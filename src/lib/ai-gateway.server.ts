// Helper server-only para chamadas de IA. NUNCA importar de código de cliente.
// Usa a chave própria do Google AI Studio (GEMINI_API_KEY) pelo endpoint compatível com OpenAI.
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";

// O caminho normal prioriza latência; o Hydrogen assume quando o Flash falha ou demora.
export const PRIMARY_MODEL = "gemini-3.8-flash";
export const FALLBACK_MODEL = "gemini-4-hydrogen";

/** Tempo máximo TOTAL (todas as tentativas somadas) de qualquer geração de IA. */
export const LIMITE_IA_MS = 15_000;
/** Limite maior, usado SOMENTE pela Redação (correção e textos de apoio). */
export const LIMITE_REDACAO_MS = 35_000;
/** Se o modelo rápido ainda não respondeu em 40% do limite, a reserva começa em paralelo. */
const FRACAO_ATRASO_RESERVA = 0.4;

export interface OpcoesIA {
  limiteMs?: number;
}

/** Erro com mensagem segura para o aluno; nunca carrega detalhes técnicos. */
export class ErroIA extends Error {
  constructor(message = "A IA demorou mais que o esperado. Tente novamente.") {
    super(message);
    this.name = "ErroIA";
  }
}

function getGemini() {
  const key = process.env["GEMINI_API_KEY"];
  if (!key) throw new ErroIA("A IA não está configurada no momento.");
  return createOpenAICompatible({
    name: "gemini",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    apiKey: key,
    supportsStructuredOutputs: true,
  });
}

type GenArgs = Omit<Parameters<typeof generateText>[0], "model" | "abortSignal">;
type Resultado = Awaited<ReturnType<typeof generateText>>;

/**
 * Gera com limite rígido de 15 s: Flash primeiro; se falhar ou passar de 6 s,
 * o Hydrogen começa em paralelo. O primeiro que terminar vence e o outro é cancelado.
 */
async function gerar(args: GenArgs, opcoes: OpcoesIA = {}): Promise<Resultado> {
  const limiteMs = opcoes.limiteMs ?? LIMITE_IA_MS;
  const gemini = getGemini();
  const modelos = [PRIMARY_MODEL, FALLBACK_MODEL];
  const controles = modelos.map(() => new AbortController());
  const iniciados = [false, false];

  return new Promise<Resultado>((resolve, reject) => {
    let encerrado = false;
    let falhas = 0;
    let atraso: ReturnType<typeof setTimeout> | undefined;

    const encerrar = (acao: () => void) => {
      if (encerrado) return;
      encerrado = true;
      clearTimeout(limite);
      clearTimeout(atraso);
      controles.forEach((c) => c.abort());
      acao();
    };

    const iniciar = (i: number) => {
      if (iniciados[i] || encerrado) return;
      iniciados[i] = true;
      generateText({
        maxOutputTokens: 3000,
        ...args,
        model: gemini(modelos[i]!),
        maxRetries: 0,
        abortSignal: controles[i]!.signal,
      } as Parameters<typeof generateText>[0]).then(
        (r) => encerrar(() => resolve(r)),
        (err) => {
          if (encerrado) return;
          console.warn(`Falha no modelo ${modelos[i]}:`, err);
          falhas++;
          if (i === 0) iniciar(1);
          if (falhas >= modelos.length) encerrar(() => reject(new ErroIA("Não consegui gerar o conteúdo agora. Tente novamente.")));
        },
      );
    };

    const limite = setTimeout(() => encerrar(() => reject(new ErroIA())), limiteMs);
    atraso = setTimeout(() => iniciar(1), limiteMs * FRACAO_ATRASO_RESERVA);
    iniciar(0);
  });
}

export async function gerarComFallback(args: GenArgs, opcoes?: OpcoesIA) {
  return gerar(args, opcoes);
}

// Mantém o nome público usado pelas questões e relatórios, com o mesmo caminho rápido.
export async function gerarQuestoesComFallback(args: GenArgs) {
  return gerar(args);
}

/** Converte qualquer erro em mensagem segura para exibir ao aluno. */
export function mensagemSegura(err: unknown, padrao: string): string {
  return err instanceof ErroIA ? err.message : padrao;
}

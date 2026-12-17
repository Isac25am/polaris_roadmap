// Helper server-only para chamadas de IA. NUNCA importar de código de cliente.
// Usa a chave própria do Google AI Studio (GEMINI_API_KEY) pelo endpoint compatível com OpenAI.
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";

// O caminho normal prioriza latência; o Hydrogen assume quando o Flash falha ou demora.
export const PRIMARY_MODEL = "gemini-3.8-flash";
export const FALLBACK_MODEL = "gemini-4-hydrogen";
/** Terceira reserva, com cota separada: cobre limite de uso ou instabilidade dos outros dois. */
export const RESERVA_MODEL = "gemini-flash-lite-latest";

/** Tempo máximo TOTAL (todas as tentativas somadas) de qualquer geração de IA. */
export const LIMITE_IA_MS = 15_000;
/** Limite maior, usado SOMENTE pela correção de Redação, para caber novas tentativas. */
export const LIMITE_REDACAO_MS = 50_000;
/** Sem resposta em 30% do limite, a próxima tentativa começa em paralelo. */
const FRACAO_ATRASO_RESERVA = 0.3;

export interface OpcoesIA {
  limiteMs?: number;
  /** Ordem dos modelos, quando a padrão não serve. */
  modelos?: string[];
  /** Lança erro se a resposta não servir; isso conta como falha e gera nova tentativa. */
  validar?: (r: Resultado) => void;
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
 * Gera com limite rígido de tempo e várias tentativas: cada falha (erro, cota ou
 * resposta inválida) dispara a próxima; demora dispara uma em paralelo.
 * A primeira resposta válida vence e as demais são canceladas.
 */
async function gerar(args: GenArgs, opcoes: OpcoesIA = {}): Promise<Resultado> {
  const limiteMs = opcoes.limiteMs ?? LIMITE_IA_MS;
  const gemini = getGemini();
  const fila = opcoes.modelos ?? [
    PRIMARY_MODEL,
    FALLBACK_MODEL,
    RESERVA_MODEL,
    PRIMARY_MODEL,
    RESERVA_MODEL,
    FALLBACK_MODEL,
  ];
  const controles: AbortController[] = [];

  return new Promise<Resultado>((resolve, reject) => {
    let encerrado = false;
    let proxima = 0;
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

    const agendar = (ms: number) => {
      clearTimeout(atraso);
      atraso = setTimeout(iniciar, ms);
    };

    const iniciar = () => {
      if (encerrado || proxima >= fila.length) return;
      const modelo = fila[proxima++]!;
      const controle = new AbortController();
      controles.push(controle);
      agendar(limiteMs * FRACAO_ATRASO_RESERVA);
      generateText({
        maxOutputTokens: 3000,
        ...args,
        model: gemini(modelo),
        maxRetries: 0,
        abortSignal: controle.signal,
      } as Parameters<typeof generateText>[0])
        .then((r) => {
          opcoes.validar?.(r);
          encerrar(() => resolve(r));
        })
        .catch((err) => {
          if (encerrado) return;
          console.warn(`Falha no modelo ${modelo}:`, err);
          falhas++;
          if (falhas >= fila.length)
            encerrar(() =>
              reject(new ErroIA("Não consegui gerar o conteúdo agora. Tente novamente.")),
            );
          // A primeira reserva é imediata; depois há uma pausa crescente (cota por minuto).
          else if (falhas === 1) iniciar();
          else agendar((falhas - 1) * 1000);
        });
    };

    const limite = setTimeout(() => encerrar(() => reject(new ErroIA())), limiteMs);
    iniciar();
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

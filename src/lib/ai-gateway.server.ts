// Helper server-only para chamadas de IA. NUNCA importar de código de cliente.
// Usa a chave própria do Google AI Studio (GEMINI_API_KEY) pelo endpoint compatível com OpenAI.
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";

// O caminho normal prioriza latência; o Hydrogen assume quando o Flash falha ou atinge limite.
export const PRIMARY_MODEL = "gemini-3.8-flash";
export const FALLBACK_MODEL = "gemini-4-hydrogen";

function getGemini() {
  const key = process.env["GEMINI_API_KEY"];
  if (!key) throw new Error("GEMINI_API_KEY não configurada.");
  return createOpenAICompatible({
    name: "gemini",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    apiKey: key,
    supportsStructuredOutputs: true,
  });
}

type GenArgs = Omit<Parameters<typeof generateText>[0], "model">;

async function gerar(args: GenArgs) {
  const gemini = getGemini();
  try {
    return await generateText({ maxOutputTokens: 4096, ...args, model: gemini(PRIMARY_MODEL), maxRetries: 0 } as Parameters<typeof generateText>[0]);
  } catch (err) {
    console.warn("Falha no Gemini Flash; tentando o Hydrogen como reserva:", err);
    return await generateText({ maxOutputTokens: 4096, ...args, model: gemini(FALLBACK_MODEL), maxRetries: 0 } as Parameters<typeof generateText>[0]);
  }
}

export async function gerarComFallback(args: GenArgs) {
  return gerar(args);
}

// Mantém o nome público usado pelas questões e relatórios, com o mesmo caminho rápido.
export async function gerarQuestoesComFallback(args: GenArgs) {
  return gerar(args);
}

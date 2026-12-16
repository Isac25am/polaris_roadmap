// Limpeza compartilhada entre servidor e renderização. Nunca habilita HTML cru.
const CHAVES_PADRAO = [
  "relatorioMarkdown",
  "aulaMarkdown",
  "apostilaMarkdown",
  "enunciado",
  "explicacao",
  "analise",
  "conteudo",
  "content",
  "texto",
  "resposta",
  "output",
] as const;

function extrairEnvelopeJson(entrada: string, chavesJson: string[]): string | undefined {
  let candidato = entrada.trim();
  const cercado = candidato.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (cercado?.[1]) candidato = cercado[1].trim();
  if (!/^[\[{]\s*"/.test(candidato)) return undefined;

  try {
    const parsed: unknown = JSON.parse(candidato);
    if (typeof parsed === "string") return parsed;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "";
    const registro = parsed as Record<string, unknown>;
    for (const chave of [...chavesJson, ...CHAVES_PADRAO]) {
      const valor = registro[chave];
      if (typeof valor === "string") return valor;
    }
    // Objetos de ferramentas, logs e envelopes sem texto didático não são exibidos.
    return "";
  } catch {
    return "";
  }
}

/** Remove envelopes e vestígios técnicos sem transformar o texto em HTML. */
export function sanitizarConteudoGerado(entrada: string, chavesJson: string[] = []): string {
  if (typeof entrada !== "string") return "";
  const extraido = extrairEnvelopeJson(entrada, chavesJson);
  let texto = (extraido ?? entrada).replace(/\r\n?/g, "\n").trim();
  if (!texto) return "";
  if (/^(?:Traceback\b|(?:[A-Za-z.]+)?(?:Error|Exception)\b|(?:ERRO|FALHA)\s+(?:DE\s+)?(?:SISTEMA|INTERNO))/i.test(texto)) return "";

  texto = texto
    .replace(/<(?:tool_response|tool_result|function_results?|function_calls?)\b[^>]*>[\s\S]*?<\/(?:tool_response|tool_result|function_results?|function_calls?)>/gi, "")
    .replace(/<(?:tool_response|tool_result|function_results?|function_calls?)\b[^>]*>[\s\S]*$/gi, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/```[\s\S]*$/g, "")
    .replace(/`([^`\n]*)`/g, "$1");

  const linhas = texto.split("\n").filter((linha) => {
    const l = linha.trim();
    if (!l) return true;
    if (/^\[(?:DEBUG|INFO|WARN|ERROR|LOG)\]/i.test(l)) return false;
    if (/^(?:console\.(?:log|warn|error)|stack trace|at\s+\S+\s+\()/i.test(l)) return false;
    if (/^(?:tool_call|tool_response|function_call|function_result)\s*:/i.test(l)) return false;
    if (/^["']?(?:role|tool_calls|function_call|arguments|finish_reason|model|request_id)["']?\s*:/i.test(l)) return false;
    if (/^(?:Como modelo de linguagem|Como uma IA|Não consigo acessar meus logs)/i.test(l)) return false;
    if (/\b(?:gemini-4-hydrogen|gemini-3\.8-flash|GEMINI_API_KEY|LOVABLE_API_KEY)\b/i.test(l)) return false;
    return true;
  });

  const limpo = linhas.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  if (/^[\[{]\s*["'](?:role|content|tool_calls|function_call|message|error)["']/i.test(limpo)) return "";
  return limpo;
}

export function textoGeradoObrigatorio(entrada: string, minimo = 3, chavesJson: string[] = []): string {
  const limpo = sanitizarConteudoGerado(entrada, chavesJson);
  if (limpo.length < minimo) throw new Error("Conteúdo gerado inválido.");
  return limpo;
}

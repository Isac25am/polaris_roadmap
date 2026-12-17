/** Mínimos de referência para o contador (o ENEM exige oficialmente ao menos 8 linhas). */
export const MINIMOS = { caracteres: 500, palavras: 80, paragrafos: 3, frases: 8 } as const;

export function contarTexto(texto: string) {
  const temLetra = /[\p{L}\p{N}]/u;
  return {
    caracteres: texto.trim().length,
    palavras: texto.split(/\s+/).filter((p) => temLetra.test(p)).length,
    paragrafos: texto.split(/\n+/).filter((p) => temLetra.test(p)).length,
    frases: texto.split(/(?:[.!?…]+["'”’)]*(?=\s|$))|\n+/).filter((f) => temLetra.test(f)).length,
  };
}

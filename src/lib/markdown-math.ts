// Converte apenas notações conhecidas; não interpreta HTML nem altera código/math existentes.
export function prepararMath(texto: string): string {
  const protegido = /(^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\2[^\n]*(?:\n|$)|^ {0,3}(?:`{3,}|~{3,})[^\n]*\n[\s\S]*$|^ {4}[^\n]*(?:\n|$)|(`+)[^`]*?\3|\$\$[\s\S]*?\$\$|(?<!\\)\$(?:\\.|[^$\n])*?(?<!\\)\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\\\\[A-Za-z]+(?:\{[^{}]*\})*|<[^>]*>|\]\([^\n)]*\))/gm;
  let resultado = "";
  let ultimo = 0;
  for (const trecho of texto.matchAll(protegido)) {
    const inicio = trecho.index ?? 0;
    resultado += converterSoltas(texto.slice(ultimo, inicio)) + trecho[0];
    ultimo = inicio + trecho[0].length;
  }
  return resultado + converterSoltas(texto.slice(ultimo));
}

function grupo(texto: string, inicio: number): number {
  if (texto[inicio] !== "{") return inicio;
  let nivel = 0;
  for (let i = inicio; i < texto.length; i++) {
    if (texto[i] === "\\") { i++; continue; }
    if (texto[i] === "{") nivel++;
    if (texto[i] === "}" && --nivel === 0) return i + 1;
  }
  return inicio;
}

function sufixos(texto: string, inicio: number): number {
  let fim = inicio;
  while (texto[fim] === "_" || texto[fim] === "^") {
    const argumento = fim + 1;
    const proximo = texto[argumento] === "{" ? grupo(texto, argumento)
      : /^[A-Za-z0-9]/.test(texto[argumento] ?? "") ? argumento + 1 : argumento;
    if (proximo === argumento) break;
    fim = proximo;
  }
  return fim;
}

function converterSoltas(texto: string): string {
  const inicioMath = /\\(bar|frac|sqrt|pi|cdot|times|leq|geq)(?![A-Za-z])|(?<![\w\\])[A-Za-z0-9](?=[_^])/g;
  let resultado = "";
  let ultimo = 0;
  for (let m = inicioMath.exec(texto); m; m = inicioMath.exec(texto)) {
    const inicio = m.index;
    let fim = inicio + m[0].length;
    const macro = m[1];
    if (macro === "bar" || macro === "sqrt" || macro === "frac") {
      let valido = true;
      for (let n = 0; n < (macro === "frac" ? 2 : 1); n++) {
        const argumento = fim + (texto.slice(fim).match(/^\s*/)?.[0].length ?? 0);
        const proximo = grupo(texto, argumento);
        if (proximo === argumento) { valido = false; break; }
        fim = proximo;
      }
      if (!valido) continue;
    }
    fim = sufixos(texto, fim);
    // Não confunde nomes de arquivos/identificadores como x_path com uma variável.
    if (!macro && (fim === inicio + 1 || /[\w]/.test(texto[fim] ?? ""))) continue;
    resultado += texto.slice(ultimo, inicio) + "$" + texto.slice(inicio, fim) + "$";
    ultimo = fim;
    inicioMath.lastIndex = fim;
  }
  return resultado + texto.slice(ultimo);
}
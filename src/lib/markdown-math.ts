// Normaliza e apresenta fórmulas e marcas Markdown geradas com delimitadores incompletos.
export function prepararMath(entrada: string): string {
  let texto = entrada
    .replace(/\u0008(?=ar\b)/g, "\\")
    .replace(/\t(?=ext\b)/g, "\\")
    .replace(/\f(?=rac\b)/g, "\\")
    .replace(/\r(?=ight\b)/g, "\\")
    .replace(/\\\\(?=(?:bar|frac|sqrt|pi|cdot|times|leq|geq|text|mathrm|mathbf|Rightarrow|infty)\b)/g, "\\");
  const protegido = /(\x60+)[^\x60]*?\1|\$\$[\s\S]*?\$\$|(?<!\\)\$(?:\\.|[^$\n])*?(?<!\\)\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|<[^>]*>|\]\([^\n)]*\)/gm;
  let resultado = "";
  let ultimo = 0;
  for (const trecho of texto.matchAll(protegido)) {
    const inicio = trecho.index ?? 0;
    resultado += limparMarcadores(converterSoltas(texto.slice(ultimo, inicio))) + trecho[0];
    ultimo = inicio + trecho[0].length;
  }
  return resultado + limparMarcadores(converterSoltas(texto.slice(ultimo)));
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
  const inicioMath = /\\(bar|frac|sqrt|pi|cdot|times|leq|geq|text|mathrm|mathbf|Rightarrow|infty)(?![A-Za-z])|(?<![\w\\])[A-Za-z0-9](?=[_^])/g;
  let resultado = "";
  let ultimo = 0;
  for (let m = inicioMath.exec(texto); m; m = inicioMath.exec(texto)) {
    const inicio = m.index;
    let fim = inicio + m[0].length;
    const macro = m[1] ?? "";
    if (["bar", "sqrt", "frac", "text", "mathrm", "mathbf"].includes(macro)) {
      const quantidade = macro === "frac" ? 2 : 1;
      let valido = true;
      for (let n = 0; n < quantidade; n++) {
        const argumento = fim + (texto.slice(fim).match(/^\s*/)?.[0].length ?? 0);
        const proximo = grupo(texto, argumento);
        if (proximo === argumento) { valido = false; break; }
        fim = proximo;
      }
      if (!valido) continue;
    }
    fim = sufixos(texto, fim);
    if (!macro && (fim === inicio + 1 || /[\w]/.test(texto[fim] ?? ""))) continue;
    resultado += texto.slice(ultimo, inicio) + "$" + texto.slice(inicio, fim) + "$";
    ultimo = fim;
    inicioMath.lastIndex = fim;
  }
  return resultado + texto.slice(ultimo);
}

function limparMarcadores(texto: string): string {
  return texto.split("\n").map((linha) => {
    linha = linha.replace(/(\*\*|__|~~)(.*?)\1/g, "$2");
    for (const marcador of ["**", "__", "~~"]) {
      const quantidade = linha.split(marcador).length - 1;
      if (quantidade % 2 !== 0) linha = linha.split(marcador).join("");
    }
    return linha;
  }).join("\n");
}

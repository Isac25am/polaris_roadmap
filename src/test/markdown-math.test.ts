import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { prepararMath } from "../lib/markdown-math";

describe("notações LaTeX antigas", () => {
  it("delimita as médias simples e ponderada citadas no print", () => {
    expect(prepararMath(String.raw`Média \bar{x} e \bar{x}_p.`))
      .toBe(String.raw`Média $\bar{x}$ e $\bar{x}_p$.`);
  });

  it("converte macros comuns, argumentos aninhados e expoentes", () => {
    expect(prepararMath(String.raw`\frac{\bar{x}_p}{2} \sqrt{x} \pi \cdot \times \leq \geq x_i x^{2}`))
      .toBe(String.raw`$\frac{\bar{x}_p}{2}$ $\sqrt{x}$ $\pi$ $\cdot$ $\times$ $\leq$ $\geq$ $x_i$ $x^{2}$`);
  });

  it("preserva math delimitado, código, literais escapados e identificadores", () => {
    const texto = String.raw`$\bar{x}$ e $$\frac{1}{2}$$ e \(\pi\)
\`\bar{x}_p\`
` .replaceAll("\\`", "`") + "```tex\n\\bar{x}\n```\n" + String.raw`\\bar{x} arquivo_nome x_path`;
    expect(prepararMath(texto)).toBe(texto);
    expect(prepararMath("    \\bar{x}\n")).toBe("    \\bar{x}\n");
  });

  it("é idempotente e deixa notações incompletas intactas", () => {
    const texto = String.raw`\bar{x}_p e \frac{1}{2}`;
    expect(prepararMath(prepararMath(texto))).toBe(prepararMath(texto));
    expect(prepararMath(String.raw`\bar{ e \frac{1} e texto normal`)).toBe(String.raw`\bar{ e \frac{1} e texto normal`);
  });

  it("renderiza as médias sem erro do KaTeX e não interpreta HTML cru", () => {
    const html = renderToStaticMarkup(createElement(ReactMarkdown, {
      remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex],
      children: prepararMath(String.raw`Média \bar{x} e \bar{x}_p. <img src=x onerror=alert(1)>`),
    }));
    expect(html).toContain('class="katex"');
    expect(html).not.toContain("katex-error");
    expect(html).not.toContain("<img");
  });
});
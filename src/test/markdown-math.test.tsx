import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { MarkdownGerado } from "@/components/generated-markdown";
import { prepararMath } from "@/lib/markdown-math";
import { linkProva, TEMAS_REDACAO } from "@/lib/redacao";

describe("texto das aulas", () => {
  it("não transforma valores em reais em fórmula", () => {
    const { container } = render(
      <MarkdownGerado
        texto={
          "Cada um gasta: R$20, R$ 25 e R$90. Essa é a **média**: R$ 40. Valores em R$ e (R$)."
        }
      />,
    );
    expect(container.querySelector(".katex")).toBeNull();
    expect(container.textContent).toBe(
      "Cada um gasta: R$20, R$ 25 e R$90. Essa é a média: R$ 40. Valores em R$ e (R$).",
    );
  });

  it("corrige a média com barra, inclusive quando o JSON comeu o \\b", () => {
    for (const texto of ["($\u0008ar{x}$)", "($\\ar{x}$)", "($\\bar{x}_p$)"]) {
      const { container } = render(<MarkdownGerado texto={texto} />);
      expect(container.querySelector(".katex")).not.toBeNull();
      expect(container.querySelector(".katex-error")).toBeNull();
      expect(container.innerHTML).not.toContain("#cc0000");
    }
  });

  it("mantém fórmulas normais", () => {
    expect(prepararMath("$R$ é o raio e $2R$ o diâmetro")).toBe("$R$ é o raio e $2R$ o diâmetro");
  });
});

describe("temas de redação", () => {
  it("abrem o PDF oficial do ENEM na página conferida", () => {
    for (const t of TEMAS_REDACAO) {
      expect(t.banca).toBe("ENEM");
      expect(linkProva(t)).toMatch(/^https:\/\/download\.inep\.gov\.br\/.+\.pdf#page=\d+$/);
    }
  });
});

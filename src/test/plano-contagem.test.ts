import { describe, expect, it } from "vitest";
import { contarTexto } from "@/lib/contagem";
import { lerTopicos, montarPlano } from "@/lib/plano";
import { lerCorrecao, notasEnem } from "@/lib/redacao-nota";

const perfil = {
  vestibulares: ["ENEM_2027", "UERJ_2027_QE1"],
  horizonte: 28,
  autoavaliacao: {},
  fracos: ["Matemática — Logaritmo"],
  sugeridos: [],
};

describe("cronograma", () => {
  it("é montado sem IA, em qualquer combinação de horas e dias", () => {
    for (const minutosPorDia of [120, 150, 180, 210, 240]) {
      for (let diasSemana = 1; diasSemana <= 7; diasSemana++) {
        const blocos = montarPlano({ ...perfil, minutosPorDia, diasSemana });
        expect(blocos.length).toBeGreaterThanOrEqual(12);
        expect(blocos.some((b) => b.topico === "Logaritmo")).toBe(true);
        for (const dia of new Set(blocos.map((b) => b.diaIndice))) {
          const doDia = blocos.filter((b) => b.diaIndice === dia);
          expect(new Set(doDia.map((b) => b.materia)).size).toBe(doDia.length);
          expect(doDia.reduce((s, b) => s + b.duracaoMin, 0)).toBeLessThanOrEqual(minutosPorDia);
        }
      }
    }
  });

  it("ignora resposta quebrada da IA", () => {
    expect(lerTopicos('{"topicos":[{"materia":"Mat')).toEqual([]);
    expect(lerTopicos("")).toEqual([]);
  });
});

describe("contador da redação", () => {
  it("conta palavras, parágrafos e frases", () => {
    const c = contarTexto("Um texto. Outro, com 1.5 ponto!\n\nSegundo parágrafo sem ponto");
    expect(c).toMatchObject({ palavras: 10, paragrafos: 2, frases: 3 });
    expect(contarTexto("   ")).toEqual({ caracteres: 0, palavras: 0, paragrafos: 0, frases: 0 });
  });
});

describe("nota do ENEM", () => {
  const c = { nota: 200, analise: "Análise." };
  const base = {
    desvios: [],
    repertorioProdutivo: true,
    proposta: { agente: true, acao: true, meio: true, finalidade: true, detalhamento: true },
    criterios: [c, c, c, c, c],
    pontosFortes: [],
    pontosMelhorar: [],
    proximosPassos: [],
  };

  it("limita a nota pelo que foi encontrado no texto", () => {
    const r = lerCorrecao(
      JSON.stringify({
        ...base,
        desvios: ["a", "b", "c", "d", "e"],
        repertorioProdutivo: false,
        proposta: { ...base.proposta, meio: false, detalhamento: false },
      }),
    );
    expect(notasEnem(r)).toEqual([120, 160, 200, 200, 120]);
  });

  it("exige os cinco critérios", () => {
    expect(() => lerCorrecao(JSON.stringify({ ...base, criterios: [c] }))).toThrow();
  });
});

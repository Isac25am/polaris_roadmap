import { describe, expect, it } from "vitest";
import { conquistasGanhas, registrarDia } from "@/lib/conquistas";
import { traduzirTexto } from "@/lib/traducao";

const zero = {
  blocos: 0,
  revisoes: 0,
  questoes: 0,
  acertos: 0,
  redacoes: 0,
  melhorRedacao: 0,
  diasUsados: 0,
  recorde: 0,
};

describe("conquistas", () => {
  it("conta dias seguidos e recomeça depois de uma falta", () => {
    const a = registrarDia(undefined, "2026-12-31")!;
    const b = registrarDia(a, "2027-01-01")!;
    expect(b).toMatchObject({ total: 2, sequencia: 2, recorde: 2 });
    expect(registrarDia(b, "2027-01-01")).toBeNull();
    expect(registrarDia(b, "2027-01-05")).toMatchObject({ total: 3, sequencia: 1, recorde: 2 });
  });

  it("não perde o que já foi ganho", () => {
    const ganhas = conquistasGanhas({ ...zero, blocos: 1 }, {}, "2026-12-16");
    expect(Object.keys(ganhas)).toEqual(["bloco-1"]);
    expect(conquistasGanhas(zero, ganhas, "2026-12-20")).toEqual(ganhas);
  });
});

describe("tradução", () => {
  it("traduz textos conhecidos e mantém o resto", () => {
    expect(traduzirTexto("Cronograma", "en")).toBe("Schedule");
    expect(traduzirTexto(" Olá, ", "es")).toBe(" Hola, ");
    expect(traduzirTexto("Cronograma de 28 dias pronto!", "en")).toBe("28-day schedule ready!");
    expect(traduzirTexto("Era Vargas", "en")).toBe("Era Vargas");
  });
});

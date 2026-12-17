import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const gerarMock = vi.fn();
vi.mock("ai", () => ({ generateText: (a: unknown) => gerarMock(a) }));
vi.mock("@ai-sdk/openai-compatible", () => ({ createOpenAICompatible: () => (m: string) => m }));

describe("gateway de IA", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    process.env["GEMINI_API_KEY"] = "x";
    gerarMock.mockReset();
  });
  afterEach(() => vi.useRealTimers());

  it("falha com mensagem segura em no máximo 15 s quando os dois modelos travam", async () => {
    gerarMock.mockImplementation(() => new Promise(() => {}));
    const { gerarComFallback, LIMITE_IA_MS } = await import("../lib/ai-gateway.server");
    const p = gerarComFallback({ prompt: "x" });
    const resultado = p.then(
      () => "ok",
      (e: Error) => e.message,
    );
    await vi.advanceTimersByTimeAsync(LIMITE_IA_MS);
    expect(await resultado).toBe("A IA demorou mais que o esperado. Tente novamente.");
  });

  it("aceita limite maior (50 s) apenas quando pedido", async () => {
    gerarMock.mockImplementation(() => new Promise(() => {}));
    const { gerarComFallback, LIMITE_REDACAO_MS } = await import("../lib/ai-gateway.server");
    let terminou = false;
    const r = gerarComFallback({ prompt: "x" }, { limiteMs: LIMITE_REDACAO_MS }).catch(() => {
      terminou = true;
    });
    await vi.advanceTimersByTimeAsync(49_000);
    expect(terminou).toBe(false);
    await vi.advanceTimersByTimeAsync(1_100);
    await r;
    expect(terminou).toBe(true);
  });

  it("usa a reserva em paralelo quando o modelo rápido demora", async () => {
    gerarMock.mockImplementation(({ model }: { model: string }) =>
      model === "gemini-4-hydrogen" ? Promise.resolve({ text: "reserva" }) : new Promise(() => {}),
    );
    const { gerarComFallback } = await import("../lib/ai-gateway.server");
    const p = gerarComFallback({ prompt: "x" });
    await vi.advanceTimersByTimeAsync(4_600);
    expect(await p).toEqual({ text: "reserva" });
  });

  it("tenta outro modelo quando a resposta não passa na validação", async () => {
    gerarMock.mockImplementation(({ model }: { model: string }) =>
      Promise.resolve({ text: model === "gemini-flash-lite-latest" ? "boa" : "ruim" }),
    );
    const { gerarComFallback } = await import("../lib/ai-gateway.server");
    const p = gerarComFallback(
      { prompt: "x" },
      {
        validar: (r) => {
          if (r.text !== "boa") throw new Error("ruim");
        },
      },
    );
    await vi.advanceTimersByTimeAsync(1_100);
    expect(await p).toEqual({ text: "boa" });
  });
});

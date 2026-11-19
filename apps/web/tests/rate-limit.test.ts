import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/server/rate-limit";

function make(limit: number, opts: { maxKeys?: number; purgeIntervalMs?: number } = {}) {
  let t = 1_000;
  const rl = createRateLimiter(limit, 1_000, { ...opts, now: () => t });
  return { rl, advance: (ms: number) => (t += ms) };
}

describe("createRateLimiter", () => {
  it("limita al superar el límite y se libera al salir de la ventana", () => {
    const { rl, advance } = make(2);
    expect([rl("a"), rl("a"), rl("a")]).toEqual([false, false, true]);
    advance(1_001);
    expect(rl("a")).toBe(false);
  });

  it("no almacena timestamps de peticiones ya limitadas", () => {
    const { rl } = make(2);
    for (let i = 0; i < 10; i++) rl("a");
    expect(rl.hitsFor("a")).toBe(2);
  });

  it("purga por intervalo: no recorre el Map hasta que pasa el intervalo", () => {
    const { rl, advance } = make(5, { purgeIntervalMs: 5_000 });
    rl("a");
    rl("b");
    advance(2_000); // expiradas pero intervalo no cumplido
    rl("c");
    expect(rl.size()).toBe(3);
    advance(3_000); // intervalo cumplido → purga
    rl("c");
    expect(rl.size()).toBe(1);
  });

  it("tope duro de claves: rechaza claves nuevas con el Map lleno y no crece", () => {
    const { rl, advance } = make(5, { maxKeys: 3, purgeIntervalMs: 60_000 });
    rl("a");
    rl("b");
    rl("c");
    expect(rl("d")).toBe(true);
    expect(rl.size()).toBe(3);
    expect(rl("a")).toBe(false); // claves existentes siguen funcionando
    advance(1_500); // expiran; purga forzada al llenarse
    expect(rl("d")).toBe(false);
    expect(rl.size()).toBe(1);
  });
});

import { describe, expect, it } from "vitest";
import { computeTilt, isTiltEnabled, resetTilt, TILT_MAX_DEG } from "@/hooks/use-tilt";

describe("computeTilt", () => {
  it("es 0 en el centro", () => {
    expect(computeTilt(0.5, 0.5)).toEqual({ rx: 0, ry: 0 });
  });
  it("se mantiene dentro de ±max en los bordes y fuera del elemento", () => {
    for (const [px, py] of [[0, 0], [1, 1], [0, 1], [1, 0], [-3, 5], [9, -9]]) {
      const { rx, ry } = computeTilt(px, py, 3);
      expect(Math.abs(rx)).toBeLessThanOrEqual(3);
      expect(Math.abs(ry)).toBeLessThanOrEqual(3);
    }
  });
  it("fuerza un máximo de 4º aunque se pida más", () => {
    const { rx, ry } = computeTilt(1, 0, 20);
    expect(rx).toBe(TILT_MAX_DEG);
    expect(ry).toBe(TILT_MAX_DEG);
  });
  it("signo: arriba inclina +rx, derecha inclina +ry", () => {
    expect(computeTilt(0.5, 0).rx).toBeGreaterThan(0);
    expect(computeTilt(1, 0.5).ry).toBeGreaterThan(0);
  });
});

describe("isTiltEnabled", () => {
  it("activo con puntero fino, sin reduced-motion y con ratón", () => {
    expect(isTiltEnabled({ fine: true, reduceMotion: false, pointerType: "mouse" })).toBe(true);
  });
  it("desactivado con reduced-motion", () => {
    expect(isTiltEnabled({ fine: true, reduceMotion: true, pointerType: "mouse" })).toBe(false);
  });
  it("desactivado con pointer coarse", () => {
    expect(isTiltEnabled({ fine: false, reduceMotion: false, pointerType: "mouse" })).toBe(false);
  });
  it("desactivado con touch o pen", () => {
    expect(isTiltEnabled({ fine: true, reduceMotion: false, pointerType: "touch" })).toBe(false);
    expect(isTiltEnabled({ fine: true, reduceMotion: false, pointerType: "pen" })).toBe(false);
  });
});

describe("resetTilt", () => {
  it("devuelve rx/ry a 0 y marca tilting=false", () => {
    const vars: Record<string, string> = { "--rx": "3deg", "--ry": "-2deg" };
    const el = {
      dataset: { tilting: "true" },
      style: { setProperty: (k: string, v: string) => void (vars[k] = v) },
    } as unknown as Parameters<typeof resetTilt>[0];
    resetTilt(el);
    expect(vars["--rx"]).toBe("0deg");
    expect(vars["--ry"]).toBe("0deg");
    expect(el.dataset.tilting).toBe("false");
  });
});

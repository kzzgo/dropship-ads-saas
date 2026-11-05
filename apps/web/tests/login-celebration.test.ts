import { describe, expect, it } from "vitest";
import {
  CELEBRATE_KEY,
  consumeLoginCelebration,
  welcomeRedirectUrl,
} from "@/lib/login-celebration";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    removeItem: (k: string) => {
      delete data[k];
    },
  };
}

describe("consumeLoginCelebration", () => {
  it("flag de sessionStorage: true una vez y se limpia", () => {
    const s = fakeStorage({ [CELEBRATE_KEY]: "1" });
    expect(consumeLoginCelebration(s, "").celebrate).toBe(true);
    expect(s.data[CELEBRATE_KEY]).toBeUndefined();
    expect(consumeLoginCelebration(s, "").celebrate).toBe(false);
  });

  it("?welcome=1: true y devuelve la query sin welcome", () => {
    const r = consumeLoginCelebration(fakeStorage(), "?welcome=1&q=a");
    expect(r).toEqual({ celebrate: true, cleanedSearch: "?q=a" });
    expect(consumeLoginCelebration(null, "?welcome=1").cleanedSearch).toBe("");
  });

  it("sin flag ni query: false y nada que limpiar", () => {
    expect(consumeLoginCelebration(fakeStorage(), "?q=a")).toEqual({
      celebrate: false,
      cleanedSearch: null,
    });
  });
});

describe("welcomeRedirectUrl", () => {
  const origin = "https://app.test";
  it("por defecto /ads?welcome=1", () => {
    expect(welcomeRedirectUrl(origin, null)).toBe(`${origin}/ads?welcome=1`);
  });
  it("respeta next y su query", () => {
    expect(welcomeRedirectUrl(origin, "/ads?q=x")).toBe(
      `${origin}/ads?q=x&welcome=1`,
    );
  });
  it("ignora next externo", () => {
    expect(welcomeRedirectUrl(origin, "//evil.com")).toBe(`${origin}/ads?welcome=1`);
    expect(welcomeRedirectUrl(origin, "/\\evil.com")).toBe(`${origin}/ads?welcome=1`);
  });
});

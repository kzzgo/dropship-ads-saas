import { describe, expect, it } from "vitest";
import {
  keyDeleteSchema,
  keyPutSchema,
  onboardingCompleteSchema,
  presetJsonSchema,
  presetUploadNameSchema,
  shopifyInstallQuerySchema,
} from "@/lib/server/schemas";

describe("keyPutSchema", () => {
  it("acepta provider válido y recorta apiKey", () => {
    const r = keyPutSchema.safeParse({ provider: "claude", apiKey: "  sk-1  " });
    expect(r.success && r.data.apiKey).toBe("sk-1");
  });
  it("rechaza provider desconocido, apiKey vacía o tipos erróneos", () => {
    expect(keyPutSchema.safeParse({ provider: "openai", apiKey: "x" }).success).toBe(false);
    expect(keyPutSchema.safeParse({ provider: "kie", apiKey: "  " }).success).toBe(false);
    expect(keyPutSchema.safeParse({ provider: "kie", apiKey: 5 }).success).toBe(false);
    expect(keyPutSchema.safeParse(null).success).toBe(false);
  });
  it("delete valida provider", () => {
    expect(keyDeleteSchema.safeParse({ provider: "kie" }).success).toBe(true);
    expect(keyDeleteSchema.safeParse({ provider: null }).success).toBe(false);
  });
});

describe("onboardingCompleteSchema", () => {
  it("acepta sin body o {}", () => {
    expect(onboardingCompleteSchema.safeParse(undefined).success).toBe(true);
    expect(onboardingCompleteSchema.safeParse({}).success).toBe(true);
  });
  it("rechaza campos inesperados", () => {
    expect(onboardingCompleteSchema.safeParse({ admin: true }).success).toBe(false);
    expect(onboardingCompleteSchema.safeParse("x").success).toBe(false);
  });
});

describe("shopifyInstallQuerySchema", () => {
  it("acepta shop válido", () => {
    expect(shopifyInstallQuerySchema.safeParse({ shop: "tienda.myshopify.com" }).success).toBe(true);
    expect(shopifyInstallQuerySchema.safeParse({ shop: "tienda", next: "onboarding" }).success).toBe(true);
  });
  it("rechaza dominios ajenos o ausentes", () => {
    expect(shopifyInstallQuerySchema.safeParse({ shop: "evil.com" }).success).toBe(false);
    expect(shopifyInstallQuerySchema.safeParse({}).success).toBe(false);
  });
});

describe("presets", () => {
  it("JSON: content obligatorio, filename sin separadores", () => {
    expect(presetJsonSchema.safeParse({ content: "# hi" }).success).toBe(true);
    expect(presetJsonSchema.safeParse({ filename: "a", content: "x" }).success).toBe(true);
    expect(presetJsonSchema.safeParse({ content: "" }).success).toBe(false);
    expect(presetJsonSchema.safeParse({ content: 1 }).success).toBe(false);
    expect(presetJsonSchema.safeParse({ filename: "../x", content: "x" }).success).toBe(false);
  });
  it("upload: solo .md", () => {
    expect(presetUploadNameSchema.safeParse("p.MD").success).toBe(true);
    expect(presetUploadNameSchema.safeParse("p.txt").success).toBe(false);
  });
});

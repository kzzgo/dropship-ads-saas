import { describe, expect, it } from "vitest";
import { generationErrorMessage, launchFailureCode, ProviderError } from "@/lib/ai/error-codes";
import { readApiError } from "@/lib/api-client";

describe("generationErrorMessage", () => {
  it("mapea códigos conocidos a español", () => {
    for (const c of ["launch_failed", "missing_keys", "validation_failed", "sync_failed", "invalid_claude_key"]) {
      expect(generationErrorMessage(c)).toMatch(/[a-záéíóú]/i);
      expect(generationErrorMessage(c)).not.toBe(c);
    }
  });
  it("desconocido o vacío → genérico, sin filtrar texto crudo", () => {
    expect(generationErrorMessage("kie boom sk-123")).toBe("La generación ha fallado");
    expect(generationErrorMessage(null)).toBe("La generación ha fallado");
    expect(generationErrorMessage("toString")).toBe("La generación ha fallado");
  });
});

describe("launchFailureCode", () => {
  it("señales claras → código específico", () => {
    expect(launchFailureCode(new ProviderError("claude", 401, "x"))).toBe("invalid_claude_key");
    expect(launchFailureCode(new ProviderError("kie", 403, "x"))).toBe("invalid_kie_key");
  });
  it("resto → launch_failed", () => {
    expect(launchFailureCode(new ProviderError("claude", 500, "x"))).toBe("launch_failed");
    expect(launchFailureCode("x")).toBe("launch_failed");
    expect(launchFailureCode(new Error("Claude API 401: texto"))).toBe("launch_failed");
    expect(generationErrorMessage("provider_failed")).not.toBe("La generación ha fallado");
  });
});

describe("readApiError", () => {
  it("incluye fields en 400", async () => {
    const res = new Response(
      JSON.stringify({ error: "Datos inválidos", code: "validation_failed", fields: { apiKey: "muy corta" } }),
      { status: 400 },
    );
    const e = await readApiError(res, "x");
    expect(e.message).toBe("Datos inválidos: muy corta");
    expect(e.fields).toEqual({ apiKey: "muy corta" });
    expect(e.code).toBe("validation_failed");
  });
  it("cuerpo no JSON → fallback", async () => {
    expect((await readApiError(new Response("no", { status: 500 }), "fb")).message).toBe("fb");
  });
});

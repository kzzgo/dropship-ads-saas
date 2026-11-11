import { describe, expect, it } from "vitest";
import { assertProductionEnv } from "@/lib/server/startup-checks";

const ok = {
  NODE_ENV: "production",
  LOG_HASH_SALT: "s",
  KIE_WEBHOOK_SECRET: "k",
  NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon",
  SUPABASE_SERVICE_ROLE_KEY: "srv",
  ENCRYPTION_KEY: "enc",
  NEXT_PUBLIC_USE_MOCKS: "false",
} as unknown as NodeJS.ProcessEnv;
const without = (k: string) => ({ ...ok, [k]: undefined }) as unknown as NodeJS.ProcessEnv;

describe("assertProductionEnv", () => {
  it("producción completa no lanza", () => expect(() => assertProductionEnv(ok)).not.toThrow());
  it.each(["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "LOG_HASH_SALT", "KIE_WEBHOOK_SECRET", "SUPABASE_SERVICE_ROLE_KEY", "ENCRYPTION_KEY"])(
    "producción sin %s lanza",
    (k) => expect(() => assertProductionEnv(without(k))).toThrow(),
  );
  it("producción con USE_MOCKS=true lanza", () =>
    expect(() => assertProductionEnv({ ...ok, NEXT_PUBLIC_USE_MOCKS: "true" } as NodeJS.ProcessEnv)).toThrow(/MOCKS/));
  it("fuera de producción no lanza aunque falte todo", () => {
    expect(() => assertProductionEnv({ NODE_ENV: "development" } as NodeJS.ProcessEnv)).not.toThrow();
    expect(() => assertProductionEnv({ NODE_ENV: "test" } as NodeJS.ProcessEnv)).not.toThrow();
  });
  it("los mensajes no contienen valores", () => {
    try {
      assertProductionEnv({ ...ok, NEXT_PUBLIC_USE_MOCKS: "true" } as NodeJS.ProcessEnv);
    } catch (e) {
      expect(String(e)).not.toContain("anon");
    }
  });
});

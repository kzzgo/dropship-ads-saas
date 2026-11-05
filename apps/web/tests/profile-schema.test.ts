import { describe, expect, it } from "vitest";
import {
  isUniqueViolation,
  profileUpdateSchema,
  usernameSchema,
  validateAvatarFile,
} from "@/lib/profile/schema";

const base = {
  username: "Mi_Tienda",
  display_name: "Ana",
  bio: "",
  website: "",
  store_url: "https://tienda.example.com",
  socials: { instagram: "@ana", tiktok: "" },
};

describe("usernameSchema", () => {
  it("normaliza a minúsculas", () => {
    expect(usernameSchema.parse("  Ana_99 ")).toBe("ana_99");
  });
  it.each(["ab", "a".repeat(31), "con espacio", "ñandú", "a-b-c"])("rechaza %s", (u) => {
    expect(usernameSchema.safeParse(u).success).toBe(false);
  });
});

describe("profileUpdateSchema", () => {
  it("acepta un perfil válido y normaliza vacíos a null", () => {
    const r = profileUpdateSchema.parse(base);
    expect(r.username).toBe("mi_tienda");
    expect(r.bio).toBeNull();
    expect(r.website).toBeNull();
    expect(r.store_url).toBe("https://tienda.example.com");
    expect(r.socials.instagram).toBe("ana");
    expect(r.socials.tiktok).toBeNull();
  });
  it("rechaza bio > 280", () => {
    expect(profileUpdateSchema.safeParse({ ...base, bio: "x".repeat(281) }).success).toBe(false);
  });
  it("rechaza nombre vacío o > 60", () => {
    expect(profileUpdateSchema.safeParse({ ...base, display_name: " " }).success).toBe(false);
    expect(profileUpdateSchema.safeParse({ ...base, display_name: "x".repeat(61) }).success).toBe(false);
  });
  it("rechaza URLs no http(s)", () => {
    expect(profileUpdateSchema.safeParse({ ...base, website: "javascript:alert(1)" }).success).toBe(false);
    expect(profileUpdateSchema.safeParse({ ...base, store_url: "no-es-url" }).success).toBe(false);
  });
  it("rechaza handle > 50", () => {
    expect(
      profileUpdateSchema.safeParse({ ...base, socials: { x: "a".repeat(51) } }).success,
    ).toBe(false);
  });
});

describe("avatar y errores", () => {
  it("valida tipo y tamaño", () => {
    expect(validateAvatarFile({ type: "image/png", size: 1000 })).toBeNull();
    expect(validateAvatarFile({ type: "image/gif", size: 1000 })).not.toBeNull();
    expect(validateAvatarFile({ type: "image/webp", size: 2 * 1024 * 1024 + 1 })).not.toBeNull();
  });
  it("detecta 23505", () => {
    expect(isUniqueViolation({ code: "23505" })).toBe(true);
    expect(isUniqueViolation({ code: "42501" })).toBe(false);
    expect(isUniqueViolation(null)).toBe(false);
  });
});

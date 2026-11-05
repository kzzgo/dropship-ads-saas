import { describe, expect, it } from "vitest";
import {
  isValidShopDomain,
  normalizeShopDomain,
} from "@/lib/shopify/shop-domain";

describe("normalizeShopDomain", () => {
  it("acepta dominio completo", () => {
    expect(normalizeShopDomain("Demo-Store.myshopify.com")).toBe(
      "demo-store.myshopify.com",
    );
  });

  it("añade .myshopify.com al handle", () => {
    expect(normalizeShopDomain("demo-store")).toBe("demo-store.myshopify.com");
  });

  it("extrae hostname de URL", () => {
    expect(normalizeShopDomain("https://Demo.myshopify.com/admin")).toBe(
      "demo.myshopify.com",
    );
  });

  it("rechaza dominios arbitrarios", () => {
    expect(normalizeShopDomain("evil.com")).toBeNull();
    expect(normalizeShopDomain("demo.myshopify.com.evil.com")).toBeNull();
    expect(normalizeShopDomain("")).toBeNull();
    expect(normalizeShopDomain(null)).toBeNull();
  });

  it("isValidShopDomain refleja normalize", () => {
    expect(isValidShopDomain("x.myshopify.com")).toBe(true);
    expect(isValidShopDomain("not-a-shop")).toBe(true); // handle → .myshopify.com
    expect(isValidShopDomain("foo.bar.com")).toBe(false);
  });
});

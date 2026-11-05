const SHOP_RE = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i;

/**
 * Valida y normaliza un dominio de tienda Shopify (*.myshopify.com).
 * Acepta "tienda", "tienda.myshopify.com" o URL completa; rechaza el resto.
 */
export function normalizeShopDomain(input: string | null | undefined): string | null {
  if (!input) return null;
  let raw = input.trim().toLowerCase();
  try {
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      raw = new URL(raw).hostname;
    }
  } catch {
    return null;
  }
  // quitar path residual si vino sin esquema
  raw = raw.split("/")[0] ?? "";
  if (!raw.includes(".")) {
    raw = `${raw}.myshopify.com`;
  }
  if (!SHOP_RE.test(raw)) return null;
  return raw;
}

export function isValidShopDomain(input: string | null | undefined): boolean {
  return normalizeShopDomain(input) !== null;
}

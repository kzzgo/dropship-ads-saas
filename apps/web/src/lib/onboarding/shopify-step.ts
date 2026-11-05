import { normalizeShopDomain } from "@/lib/shopify/shop-domain";

export type ShopRow = { shop_domain: string; uninstalled_at: string | null };

export type ShopifyStepState =
  | { kind: "none" }
  | { kind: "connected"; shop: string }
  | { kind: "uninstalled"; shop: string }
  | { kind: "error"; message: string; shop?: string };

/** Códigos que el callback de INT-A puede devolver en `?shopify_error=`. */
export const SHOPIFY_ERROR_MESSAGES: Record<string, string> = {
  session: "La sesión no coincide con la instalación. Vuelve a iniciar sesión e inténtalo de nuevo.",
  taken: "Esa tienda ya está conectada a otra cuenta.",
  state: "La autorización expiró. Inténtalo de nuevo.",
  failed: "No se pudo conectar la tienda. Inténtalo de nuevo.",
};

export const SHOPIFY_RETURN_COOKIE = "shopify_return";
export const ONBOARDING_RETURN = "onboarding";

export function shopifyErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return SHOPIFY_ERROR_MESSAGES[code] ?? SHOPIFY_ERROR_MESSAGES.failed;
}

/** Valida el input con el normalizador existente. */
export function validateShopInput(
  input: string,
): { ok: true; shop: string } | { ok: false; error: string } {
  const shop = normalizeShopDomain(input);
  if (!shop) {
    return { ok: false, error: "Dominio no válido. Usa tu-tienda.myshopify.com" };
  }
  return { ok: true, shop };
}

/** URL de la ruta install existente, con retorno al onboarding. */
export function buildInstallUrl(shop: string): string {
  const q = new URLSearchParams({ shop, next: ONBOARDING_RETURN });
  return `/api/shopify/install?${q.toString()}`;
}

/** Estado del paso: error del callback > fila real de shopify_stores. */
export function resolveShopifyStepState(args: {
  rows: ShopRow[] | null | undefined;
  errorCode?: string | null;
}): ShopifyStepState {
  const message = shopifyErrorMessage(args.errorCode);
  if (message) return { kind: "error", message };
  const rows = args.rows ?? [];
  if (!rows.length) return { kind: "none" };
  const active = rows.find((r) => !r.uninstalled_at);
  if (active) return { kind: "connected", shop: active.shop_domain };
  return { kind: "uninstalled", shop: rows[0].shop_domain };
}

/** Termina el onboarding (igual que hoy). */
export async function completeOnboarding(
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  const res = await fetchImpl("/api/onboarding/complete", { method: "POST" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.error || "Error");
}

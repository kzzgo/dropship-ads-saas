import { cookies, headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { ShopifyStats, ShopifyStatsRange } from "@/types";

export type ShopifyStatsResult =
  | { ok: true; stats: ShopifyStats }
  | { ok: false; kind: "not_found" | "reauth" | "error"; status: number };

/** Tienda del usuario (RLS: solo las propias). Prefiere una activa sobre una desinstalada. */
export async function getConnectedShop(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("shopify_stores")
    .select("shop_domain, uninstalled_at")
    .order("installed_at", { ascending: false });
  if (!data?.length) return null;
  return (data.find((r) => !r.uninstalled_at) ?? data[0]).shop_domain;
}

/** Filas de tienda del usuario (RLS). El token no es legible con el cliente de usuario: solo uninstalled_at. */
export async function getShopRows(): Promise<{ shop_domain: string; uninstalled_at: string | null }[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("shopify_stores")
    .select("shop_domain, uninstalled_at")
    .order("installed_at", { ascending: false });
  return data ?? [];
}

async function baseUrl(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// INTEGRATION(/api/shopify/stats): llamada real con las cookies de sesión.
export async function getShopifyStats(
  shop: string,
  range: ShopifyStatsRange,
): Promise<ShopifyStatsResult> {
  const cookieHeader = (await cookies())
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
  const url = `${await baseUrl()}/api/shopify/stats?shop=${encodeURIComponent(shop)}&range=${range}`;
  try {
    const res = await fetch(url, { headers: { cookie: cookieHeader }, cache: "no-store" });
    if (res.ok) return { ok: true, stats: (await res.json()) as ShopifyStats };
    if (res.status === 404) return { ok: false, kind: "not_found", status: 404 };
    if (res.status === 409) {
      const body = (await res.json().catch(() => null)) as { code?: string } | null;
      return {
        ok: false,
        kind: body?.code === "shopify_reauth_required" ? "reauth" : "not_found",
        status: 409,
      };
    }
    return { ok: false, kind: "error", status: res.status };
  } catch {
    return { ok: false, kind: "error", status: 502 };
  }
}

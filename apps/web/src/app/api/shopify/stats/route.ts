import { NextRequest, NextResponse } from "next/server";
import { normalizeShopDomain } from "@/lib/shopify/shop-domain";
import { getUserIdFromRequest } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { decryptTokenColumns } from "@/lib/shopify/token-store";
import { fetchStoreStats, type StatsRange } from "@/lib/shopify/stats";
import { ShopifyAuthError } from "@/lib/shopify/graphql";
import { createRequestLogger } from "@/lib/server/log";

// Rate limit in-memory (por instancia): máx. 20 peticiones/min por usuario.
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

function rateLimited(userId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(userId, recent);
  return recent.length > RATE_LIMIT;
}

/**
 * GET /api/shopify/stats?shop=tienda.myshopify.com&range=7d|30d
 */
export async function GET(req: NextRequest) {
  const log = createRequestLogger(req, "api/shopify/stats:GET");
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    log.setUser(userId);

    if (rateLimited(userId)) {
      return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
    }

    const shop = normalizeShopDomain(req.nextUrl.searchParams.get("shop"));
    const rangeParam = req.nextUrl.searchParams.get("range") ?? "7d";
    if (!shop) {
      return NextResponse.json({ error: "shop inválido" }, { status: 400 });
    }
    if (rangeParam !== "7d" && rangeParam !== "30d") {
      return NextResponse.json(
        { error: "range debe ser 7d o 30d" },
        { status: 400 },
      );
    }
    const range = rangeParam as StatsRange;

    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("shopify_stores")
      .select(
        "access_token_ciphertext, access_token_iv, key_version, user_id, uninstalled_at",
      )
      .eq("shop_domain", shop)
      .maybeSingle();

    if (error) {
      log.error("lookup_failed", error);
      return NextResponse.json({ error: "Error interno" }, { status: 500 });
    }
    if (!data || data.user_id !== userId) {
      return NextResponse.json({ error: "Tienda no encontrada" }, { status: 404 });
    }
    if (
      data.uninstalled_at ||
      !data.access_token_ciphertext ||
      !data.access_token_iv
    ) {
      return NextResponse.json(
        { error: "App desinstalada o sin token" },
        { status: 409 },
      );
    }

    const accessToken = decryptTokenColumns({
      access_token_ciphertext: data.access_token_ciphertext,
      access_token_iv: data.access_token_iv,
      key_version: data.key_version,
    });
    try {
      const stats = await fetchStoreStats(shop, accessToken, range);
      return NextResponse.json(stats);
    } catch (err) {
      if (err instanceof ShopifyAuthError) {
        await supabase
          .from("shopify_stores")
          .update({
            access_token_ciphertext: null,
            access_token_iv: null,
            uninstalled_at: new Date().toISOString(),
          })
          .eq("shop_domain", shop)
          .eq("user_id", userId);
        return NextResponse.json(
          { error: "Hay que volver a autorizar la tienda", code: "shopify_reauth_required" },
          { status: 409 },
        );
      }
      log.error("provider_error", err);
      return NextResponse.json({ error: "Shopify no responde" }, { status: 502 });
    }
  } catch (err) {
    log.error("unexpected", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

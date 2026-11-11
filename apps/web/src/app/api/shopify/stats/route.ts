import { NextRequest, NextResponse } from "next/server";
import { normalizeShopDomain } from "@/lib/shopify/shop-domain";
import { getUserIdFromRequest } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { decryptTokenColumns } from "@/lib/shopify/token-store";
import { fetchStoreStats, type StatsRange } from "@/lib/shopify/stats";
import { ShopifyAuthError } from "@/lib/shopify/graphql";
import { apiError } from "@/lib/server/api-error";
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
      return apiError("unauthorized", log);
    }

    log.setUser(userId);

    if (rateLimited(userId)) {
      return apiError("rate_limited", log);
    }

    const shop = normalizeShopDomain(req.nextUrl.searchParams.get("shop"));
    const rangeParam = req.nextUrl.searchParams.get("range") ?? "7d";
    if (!shop) {
      return apiError("invalid_shop", log);
    }
    if (rangeParam !== "7d" && rangeParam !== "30d") {
      return apiError("validation_failed", log, { fields: { range: "debe ser 7d o 30d" } });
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
      return apiError("internal_error", log, { cause: error });
    }
    if (!data || data.user_id !== userId) {
      return apiError("not_found", log);
    }
    if (
      data.uninstalled_at ||
      !data.access_token_ciphertext ||
      !data.access_token_iv
    ) {
      return apiError("store_unavailable", log);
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
        return apiError("shopify_reauth_required", log);
      }
      return apiError("provider_error", log, { cause: err });
    }
  } catch (err) {
    return apiError("internal_error", log, { cause: err });
  }
}

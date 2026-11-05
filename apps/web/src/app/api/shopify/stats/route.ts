import { NextRequest, NextResponse } from "next/server";
import { normalizeShopDomain } from "@/lib/shopify/shop-domain";
import { getUserIdFromRequest } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { decryptTokenColumns } from "@/lib/shopify/token-store";
import { fetchStoreStats, type StatsRange } from "@/lib/shopify/stats";

/**
 * GET /api/shopify/stats?shop=tienda.myshopify.com&range=7d|30d
 */
export async function GET(req: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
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
      return NextResponse.json({ error: error.message }, { status: 500 });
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
    const stats = await fetchStoreStats(shop, accessToken, range);
    return NextResponse.json(stats);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error interno";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

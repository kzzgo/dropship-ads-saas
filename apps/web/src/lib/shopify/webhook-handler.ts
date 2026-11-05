import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookHmac } from "./hmac";
import { requireShopifyEnv } from "./env";
import { createServiceClient } from "@/lib/supabase/server";
import { normalizeShopDomain } from "./shop-domain";
import { NULL_TOKEN_COLUMNS } from "./token-store";

export type WebhookKind =
  | "app_uninstalled"
  | "customers_data_request"
  | "customers_redact"
  | "shop_redact";

/**
 * Wrapper común: lee body crudo, verifica HMAC, despacha.
 */
export async function handleShopifyWebhook(
  req: NextRequest,
  kind: WebhookKind,
): Promise<NextResponse> {
  const rawBody = await req.text();
  const { apiSecret } = requireShopifyEnv();
  const hmac = req.headers.get("x-shopify-hmac-sha256");

  if (!verifyWebhookHmac(rawBody, hmac, apiSecret)) {
    return NextResponse.json({ error: "HMAC inválido" }, { status: 401 });
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const shopHeader = req.headers.get("x-shopify-shop-domain");
  const shop =
    normalizeShopDomain(shopHeader) ??
    normalizeShopDomain(
      typeof payload.shop_domain === "string" ? payload.shop_domain : null,
    ) ??
    normalizeShopDomain(
      typeof payload.domain === "string" ? payload.domain : null,
    );

  if (kind === "app_uninstalled" || kind === "shop_redact") {
    if (!shop) {
      return NextResponse.json({ error: "shop desconocido" }, { status: 400 });
    }
    const supabase = createServiceClient();
    if (kind === "app_uninstalled") {
      await supabase
        .from("shopify_stores")
        .update({
          ...NULL_TOKEN_COLUMNS,
          uninstalled_at: new Date().toISOString(),
        })
        .eq("shop_domain", shop);
    } else {
      await supabase.from("shopify_stores").delete().eq("shop_domain", shop);
    }
  }

  if (kind === "customers_data_request" || kind === "customers_redact") {
    console.info(
      JSON.stringify({
        event: "shopify_gdpr",
        kind,
        shop,
        customer_id:
          (payload.customer as { id?: number } | undefined)?.id ?? null,
      }),
    );
  }

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { normalizeShopDomain } from "@/lib/shopify/shop-domain";
import { verifyOAuthHmac } from "@/lib/shopify/hmac";
import { requireShopifyEnv } from "@/lib/shopify/env";
import {
  OAUTH_STATE_COOKIE,
  SCOPES_STRING,
} from "@/lib/shopify/constants";
import { encryptAccessToken } from "@/lib/shopify/token-crypto";
import { createServiceClient } from "@/lib/supabase/server";
import { registerMandatoryWebhooks } from "@/lib/shopify/webhooks-register";

type TokenResponse = {
  access_token: string;
  scope: string;
};

/**
 * GET /api/shopify/callback — verifica HMAC + state, intercambia code, upsert tienda.
 */
export async function GET(req: NextRequest) {
  await connection();
  const { apiKey, apiSecret, appUrl } = requireShopifyEnv();
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());

  if (!verifyOAuthHmac(params, apiSecret)) {
    return NextResponse.json({ error: "HMAC inválido" }, { status: 401 });
  }

  const shop = normalizeShopDomain(params.shop);
  const code = params.code;
  const state = params.state;
  if (!shop || !code || !state) {
    return NextResponse.json(
      { error: "Faltan shop/code/state" },
      { status: 400 },
    );
  }

  const cookieState = req.cookies.get(OAUTH_STATE_COOKIE)?.value;
  if (!cookieState || cookieState !== state) {
    return NextResponse.json({ error: "State inválido o expirado" }, { status: 401 });
  }

  const userId = state.includes(".") ? state.split(".").slice(1).join(".") : null;
  if (!userId) {
    return NextResponse.json({ error: "State sin user_id" }, { status: 400 });
  }

  const tokenRes = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: apiKey,
      client_secret: apiSecret,
      code,
    }),
  });

  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    return NextResponse.json(
      { error: `Token exchange falló: ${text.slice(0, 200)}` },
      { status: 502 },
    );
  }

  const tokenJson = (await tokenRes.json()) as TokenResponse;
  if (!tokenJson.access_token) {
    return NextResponse.json({ error: "Sin access_token" }, { status: 502 });
  }

  const encrypted = encryptAccessToken(tokenJson.access_token);
  const scopes = tokenJson.scope || SCOPES_STRING;

  const supabase = createServiceClient();
  const { error: upsertError } = await supabase.from("shopify_stores").upsert(
    {
      user_id: userId,
      shop_domain: shop,
      ...encrypted,
      scopes,
      installed_at: new Date().toISOString(),
      uninstalled_at: null,
    },
    { onConflict: "shop_domain" },
  );

  if (upsertError) {
    return NextResponse.json(
      { error: `DB upsert: ${upsertError.message}` },
      { status: 500 },
    );
  }

  try {
    await registerMandatoryWebhooks(shop, tokenJson.access_token, appUrl);
  } catch (err) {
    console.error("Registro de webhooks falló:", err);
  }

  const res = NextResponse.redirect(
    `${appUrl}/dashboard?shop=${encodeURIComponent(shop)}`,
  );
  res.cookies.set(OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}

import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { normalizeShopDomain } from "@/lib/shopify/shop-domain";
import { verifyOAuthHmac } from "@/lib/shopify/hmac";
import { requireShopifyEnv } from "@/lib/shopify/env";
import {
  OAUTH_STATE_COOKIE,
  SCOPES_STRING,
} from "@/lib/shopify/constants";
import { encryptTokenColumns } from "@/lib/shopify/token-store";
import { getUserIdFromRequest } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { ONBOARDING_RETURN, SHOPIFY_RETURN_COOKIE } from "@/lib/onboarding/shopify-step";
import { registerMandatoryWebhooks } from "@/lib/shopify/webhooks-register";
import { apiError } from "@/lib/server/api-error";
import { createRequestLogger, scrubText } from "@/lib/server/log";

const TOKEN_EXCHANGE_TIMEOUT_MS = 10_000;

type TokenResponse = {
  access_token: string;
  scope: string;
};

/**
 * GET /api/shopify/callback — verifica HMAC + state, intercambia code, upsert tienda.
 */
export async function GET(req: NextRequest) {
  await connection();
  const log = createRequestLogger(req, "api/shopify/callback:GET");
  const { apiKey, apiSecret, appUrl } = requireShopifyEnv();
  const fromOnboarding = req.cookies.get(SHOPIFY_RETURN_COOKIE)?.value === ONBOARDING_RETURN;
  // Si el flujo vino del onboarding, los 403/409 vuelven allí con ?shopify_error=.
  const onboardingError = (code: string) => {
    const res = NextResponse.redirect(
      `${appUrl}/onboarding?step=shopify&shopify_error=${code}`,
    );
    res.cookies.set(SHOPIFY_RETURN_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  };
  // Navegación del navegador (el callback OAuth lo es): redirigir en vez de mostrar JSON crudo.
  const isNavigation =
    req.headers.get("sec-fetch-mode") === "navigate" ||
    (req.headers.get("accept") ?? "").includes("text/html");
  const providerError = (cause: unknown) => {
    const json = apiError("provider_error", log, { cause }); // registra y construye el 502
    if (fromOnboarding) return onboardingError("provider");
    if (isNavigation) return NextResponse.redirect(`${appUrl}/shopify?shopify_error=provider`);
    return json;
  };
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

  const sessionUserId = await getUserIdFromRequest(req);
  if (!sessionUserId || sessionUserId !== userId) {
    if (fromOnboarding) return onboardingError("session");
    return NextResponse.json(
      { error: "La sesión no coincide con el state" },
      { status: 403 },
    );
  }

  const supabase = createServiceClient();
  const { data: existing, error: existingError } = await supabase
    .from("shopify_stores")
    .select("user_id, uninstalled_at")
    .eq("shop_domain", shop)
    .maybeSingle();
  if (existingError) {
    return apiError("internal_error", log, { cause: existingError });
  }
  if (existing && existing.user_id !== userId && !existing.uninstalled_at) {
    if (fromOnboarding) return onboardingError("taken");
    return NextResponse.json(
      { error: "La tienda ya está instalada por otro usuario" },
      { status: 409 },
    );
  }

  let tokenRes: Response;
  try {
    tokenRes = await fetch(`https://${shop}/admin/oauth/access_token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        client_id: apiKey,
        client_secret: apiSecret,
        code,
      }),
      signal: AbortSignal.timeout(TOKEN_EXCHANGE_TIMEOUT_MS),
    });
  } catch (err) {
    return providerError(err);
  }

  if (!tokenRes.ok) {
    // El body de Shopify solo va al log (saneado), nunca al cliente.
    const text = await tokenRes.text().catch(() => "");
    log.error("token_exchange_failed", undefined, {
      status: tokenRes.status,
      detail: scrubText(text).slice(0, 200),
    });
    return providerError(new Error(`token exchange status ${tokenRes.status}`));
  }

  let tokenJson: Partial<TokenResponse> | null = null;
  try {
    tokenJson = (await tokenRes.json()) as Partial<TokenResponse> | null;
  } catch (err) {
    return providerError(err);
  }
  const accessToken = tokenJson?.access_token;
  if (typeof accessToken !== "string" || !accessToken) {
    return providerError(new Error("token exchange sin access_token"));
  }

  const encrypted = encryptTokenColumns(accessToken);
  const scopes = tokenJson?.scope || SCOPES_STRING;

  // Atómico: la función solo actualiza si la tienda es del mismo usuario o está
  // desinstalada; si no, devuelve null → 409 (evita carreras entre instalaciones).
  const { data: storeId, error: upsertError } = await supabase.rpc(
    "upsert_shopify_store",
    {
      p_user_id: userId,
      p_shop_domain: shop,
      p_ciphertext: encrypted.access_token_ciphertext,
      p_iv: encrypted.access_token_iv,
      p_key_version: encrypted.key_version,
      p_scopes: scopes,
    },
  );

  if (upsertError) {
    return apiError("internal_error", log, { cause: upsertError });
  }
  if (!storeId) {
    if (fromOnboarding) return onboardingError("taken");
    return NextResponse.json(
      { error: "La tienda ya está instalada por otro usuario" },
      { status: 409 },
    );
  }

  try {
    await registerMandatoryWebhooks(shop, accessToken, appUrl);
  } catch (err) {
    log.error("webhooks_register_failed", err);
  }

  const res = NextResponse.redirect(
    fromOnboarding
      ? `${appUrl}/onboarding?step=shopify&shop=${encodeURIComponent(shop)}`
      : `${appUrl}/shopify?shop=${encodeURIComponent(shop)}`,
  );
  if (fromOnboarding) {
    res.cookies.set(SHOPIFY_RETURN_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  }
  res.cookies.set(OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}

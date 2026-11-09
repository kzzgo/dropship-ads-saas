import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { normalizeShopDomain } from "@/lib/shopify/shop-domain";
import { requireShopifyEnv } from "@/lib/shopify/env";
import {
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_MAX_AGE_SEC,
  SCOPES_STRING,
} from "@/lib/shopify/constants";
import { getUserIdFromRequest } from "@/lib/auth";
import { apiError, zodFields } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";
import { shopifyInstallQuerySchema } from "@/lib/server/schemas";
import { ONBOARDING_RETURN, SHOPIFY_RETURN_COOKIE } from "@/lib/onboarding/shopify-step";

/**
 * GET /api/shopify/install?shop=tienda.myshopify.com
 * Inicia OAuth: valida shop, exige usuario logueado, guarda state en cookie httpOnly.
 */
export async function GET(req: NextRequest) {
  const log = createRequestLogger(req, "api/shopify/install:GET");
  try {
    const { apiKey, appUrl } = requireShopifyEnv();
    const parsed = shopifyInstallQuerySchema.safeParse({
      shop: req.nextUrl.searchParams.get("shop") ?? undefined,
      next: req.nextUrl.searchParams.get("next") ?? undefined,
    });
    const shop = parsed.success ? normalizeShopDomain(parsed.data.shop) : null;
    if (!parsed.success || !shop) {
      return apiError("invalid_shop", log, {
        fields: parsed.success ? undefined : zodFields(parsed.error),
      });
    }

    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return apiError("unauthorized", log);
    }
    log.setUser(userId);

    const nonce = randomBytes(16).toString("hex");
    // state = nonce.userId (firmado implícitamente vía cookie httpOnly + HMAC del callback)
    const state = `${nonce}.${userId}`;

    const redirectUri = `${appUrl}/api/shopify/callback`;
    const authUrl = new URL(`https://${shop}/admin/oauth/authorize`);
    authUrl.searchParams.set("client_id", apiKey);
    authUrl.searchParams.set("scope", SCOPES_STRING);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("state", state);

    const res = NextResponse.redirect(authUrl.toString());
    res.cookies.set(OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: OAUTH_STATE_MAX_AGE_SEC,
    });
    // Retorno opcional al onboarding (lista blanca: solo "onboarding").
    if (req.nextUrl.searchParams.get("next") === ONBOARDING_RETURN) {
      res.cookies.set(SHOPIFY_RETURN_COOKIE, ONBOARDING_RETURN, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: OAUTH_STATE_MAX_AGE_SEC,
      });
    }
    return res;
  } catch (err) {
    return apiError("internal_error", log, { cause: err });
  }
}

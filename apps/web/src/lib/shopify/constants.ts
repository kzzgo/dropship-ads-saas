/** Versión estable Admin API pinneada (latest stable a 2026-11). */
export const SHOPIFY_API_VERSION = "2026-10";

export const SHOPIFY_SCOPES = ["read_products", "read_orders"] as const;

export const SCOPES_STRING = SHOPIFY_SCOPES.join(",");

export const OAUTH_STATE_COOKIE = "shopify_oauth_state";
export const OAUTH_STATE_MAX_AGE_SEC = 60 * 10; // 10 min

export const WEBHOOK_TOPICS = [
  "app/uninstalled",
  "customers/data_request",
  "customers/redact",
  "shop/redact",
] as const;

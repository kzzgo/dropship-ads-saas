export function requireShopifyEnv() {
  const apiKey = process.env.SHOPIFY_API_KEY;
  const apiSecret = process.env.SHOPIFY_API_SECRET;
  const appUrl = process.env.SHOPIFY_APP_URL?.replace(/\/$/, "");
  if (!apiKey || !apiSecret || !appUrl) {
    throw new Error(
      "Faltan SHOPIFY_API_KEY / SHOPIFY_API_SECRET / SHOPIFY_APP_URL",
    );
  }
  return { apiKey, apiSecret, appUrl };
}

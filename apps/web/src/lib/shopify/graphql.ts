import { SHOPIFY_API_VERSION } from "./constants";

export type GraphQLResponse<T> = {
  data?: T;
  errors?: Array<{ message: string; extensions?: Record<string, unknown> }>;
  extensions?: {
    cost?: {
      requestedQueryCost: number;
      actualQueryCost: number;
      throttleStatus?: {
        maximumAvailable: number;
        currentlyAvailable: number;
        restoreRate: number;
      };
    };
  };
};

const MAX_RETRIES = 4;

/** Admin API respondió 401: el token ya no es válido (reauth necesaria). */
export class ShopifyAuthError extends Error {
  constructor() {
    super("Shopify Admin API: token inválido o revocado");
    this.name = "ShopifyAuthError";
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Cliente GraphQL Admin con reintentos ante throttle (cost / 429).
 */
export async function shopifyAdminGraphql<T>(
  shopDomain: string,
  accessToken: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const url = `https://${shopDomain}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`;

  let attempt = 0;
  while (true) {
    attempt += 1;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": accessToken,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (res.status === 429 && attempt <= MAX_RETRIES) {
      const retryAfter = Number(res.headers.get("Retry-After") ?? "2");
      await sleep(Math.max(1, retryAfter) * 1000 * attempt);
      continue;
    }

    if (res.status === 401) {
      throw new ShopifyAuthError();
    }

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Shopify GraphQL HTTP ${res.status}: ${text.slice(0, 300)}`);
    }

    const json = (await res.json()) as GraphQLResponse<T>;

    const throttle = json.extensions?.cost?.throttleStatus;
    if (
      throttle &&
      throttle.currentlyAvailable < 50 &&
      attempt <= MAX_RETRIES
    ) {
      // Dejar recuperar un poco el bucket antes de seguir paginando
      const waitMs = Math.ceil(
        ((50 - throttle.currentlyAvailable) / Math.max(1, throttle.restoreRate)) *
          1000,
      );
      await sleep(Math.min(5000, Math.max(250, waitMs)));
    }

    if (json.errors?.length) {
      const msg = json.errors.map((e) => e.message).join("; ");
      // Throttle a nivel GraphQL
      if (/throttl/i.test(msg) && attempt <= MAX_RETRIES) {
        await sleep(1000 * attempt);
        continue;
      }
      throw new Error(`Shopify GraphQL errors: ${msg}`);
    }

    if (!json.data) {
      throw new Error("Shopify GraphQL: respuesta sin data");
    }
    return json.data;
  }
}

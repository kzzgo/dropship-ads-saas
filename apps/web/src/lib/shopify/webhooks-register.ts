import { shopifyAdminGraphql } from "./graphql";

type WebhookSubscriptionCreate = {
  webhookSubscriptionCreate: {
    userErrors: Array<{ field: string[] | null; message: string }>;
    webhookSubscription: { id: string } | null;
  };
};

const MUTATION = `
  mutation webhookSubscriptionCreate($topic: WebhookSubscriptionTopic!, $callbackUrl: URL!) {
    webhookSubscriptionCreate(
      topic: $topic
      webhookSubscription: { callbackUrl: $callbackUrl, format: JSON }
    ) {
      userErrors { field message }
      webhookSubscription { id }
    }
  }
`;

/**
 * Registra app/uninstalled vía Admin GraphQL.
 * Los webhooks GDPR obligatorios (customers/data_request, customers/redact, shop/redact)
 * se declaran en Partner Dashboard → Compliance webhooks (no vía esta mutación).
 */
export async function registerMandatoryWebhooks(
  shopDomain: string,
  accessToken: string,
  appUrl: string,
): Promise<void> {
  const base = appUrl.replace(/\/$/, "");
  const data = await shopifyAdminGraphql<WebhookSubscriptionCreate>(
    shopDomain,
    accessToken,
    MUTATION,
    {
      topic: "APP_UNINSTALLED",
      callbackUrl: `${base}/api/shopify/webhooks/app-uninstalled`,
    },
  );
  const errors = data.webhookSubscriptionCreate.userErrors;
  const fatal = errors.filter((e) => !/already|taken|address/i.test(e.message));
  if (fatal.length) {
    throw new Error(
      `Webhook app/uninstalled: ${fatal.map((e) => e.message).join("; ")}`,
    );
  }
}

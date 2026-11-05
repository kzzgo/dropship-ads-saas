import { NextRequest } from "next/server";
import { handleShopifyWebhook } from "@/lib/shopify/webhook-handler";


export async function POST(req: NextRequest) {
  return handleShopifyWebhook(req, "shop_redact");
}

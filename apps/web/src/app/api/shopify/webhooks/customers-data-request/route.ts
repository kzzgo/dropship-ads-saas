import { NextRequest } from "next/server";
import { handleShopifyWebhook } from "@/lib/shopify/webhook-handler";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  return handleShopifyWebhook(req, "customers_data_request");
}

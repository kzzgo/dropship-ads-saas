import { shopifyStats as mockStats } from "@/lib/mocks";
import type { ShopifyStats } from "@/types";

export async function getShopifyStats(): Promise<ShopifyStats> {
  await Promise.resolve();
  return mockStats;
}

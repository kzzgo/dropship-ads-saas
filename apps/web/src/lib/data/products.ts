import { products as mockProducts } from "@/lib/mocks";
import type { Product } from "@/types";

export async function listProducts(): Promise<Product[]> {
  await Promise.resolve();
  return mockProducts;
}

export async function getProductById(id: string): Promise<Product | null> {
  await Promise.resolve();
  return mockProducts.find((p) => p.id === id) ?? null;
}

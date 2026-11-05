import { describe, expect, it } from "vitest";
import { aggregateStats, rangeToDates, type RawOrder } from "@/lib/shopify/stats";

describe("rangeToDates", () => {
  it("7d y 30d respecto a now", () => {
    const now = new Date("2026-11-05T12:00:00.000Z");
    const r7 = rangeToDates("7d", now);
    const r30 = rangeToDates("30d", now);
    expect(r7.to.toISOString()).toBe(now.toISOString());
    expect(r7.from.toISOString()).toBe("2026-10-29T12:00:00.000Z");
    expect(r30.from.toISOString()).toBe("2026-10-06T12:00:00.000Z");
  });
});

describe("aggregateStats", () => {
  const orders: RawOrder[] = [
    {
      total: 100,
      currencyCode: "EUR",
      lines: [
        { productId: "gid://shopify/Product/1", title: "Camiseta", quantity: 2, revenue: 60 },
        { productId: "gid://shopify/Product/2", title: "Gorra", quantity: 1, revenue: 40 },
      ],
    },
    {
      total: 50,
      currencyCode: "EUR",
      lines: [
        { productId: "gid://shopify/Product/1", title: "Camiseta", quantity: 1, revenue: 50 },
      ],
    },
  ];

  it("calcula ventas, pedidos, AOV y top productos", () => {
    const from = new Date("2026-10-29T00:00:00Z");
    const to = new Date("2026-11-05T00:00:00Z");
    const stats = aggregateStats("demo.myshopify.com", "7d", from, to, orders);

    expect(stats.totalSales).toBe(150);
    expect(stats.orderCount).toBe(2);
    expect(stats.aov).toBe(75);
    expect(stats.currencyCode).toBe("EUR");
    expect(stats.topProducts[0]).toMatchObject({
      productId: "gid://shopify/Product/1",
      title: "Camiseta",
      quantity: 3,
      revenue: 110,
    });
    expect(stats.topProducts[1].title).toBe("Gorra");
  });

  it("maneja cero pedidos", () => {
    const from = new Date();
    const to = new Date();
    const stats = aggregateStats("demo.myshopify.com", "30d", from, to, []);
    expect(stats.totalSales).toBe(0);
    expect(stats.orderCount).toBe(0);
    expect(stats.aov).toBe(0);
    expect(stats.topProducts).toEqual([]);
  });
});

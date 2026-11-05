import { shopifyAdminGraphql } from "./graphql";

export type StatsRange = "7d" | "30d";

export type TopProduct = {
  productId: string;
  title: string;
  quantity: number;
  revenue: number;
};

export type StoreStats = {
  shop: string;
  range: StatsRange;
  from: string;
  to: string;
  /** Código ISO 4217 (contrato CONTRACTS: `currency`). */
  currency: string;
  totalSales: number;
  orderCount: number;
  aov: number;
  topProducts: TopProduct[];
};

type OrdersPage = {
  orders: {
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    edges: Array<{
      cursor: string;
      node: {
        id: string;
        createdAt: string;
        totalPriceSet: {
          shopMoney: { amount: string; currencyCode: string };
        };
        lineItems: {
          edges: Array<{
            node: {
              quantity: number;
              title: string;
              originalTotalSet: {
                shopMoney: { amount: string; currencyCode: string };
              };
              product: { id: string; title: string } | null;
            };
          }>;
        };
      };
    }>;
  };
};

const ORDERS_QUERY = `
  query OrdersForStats($query: String!, $cursor: String) {
    orders(first: 50, after: $cursor, query: $query, sortKey: CREATED_AT) {
      pageInfo { hasNextPage endCursor }
      edges {
        cursor
        node {
          id
          createdAt
          totalPriceSet { shopMoney { amount currencyCode } }
          lineItems(first: 50) {
            edges {
              node {
                quantity
                title
                originalTotalSet { shopMoney { amount currencyCode } }
                product { id title }
              }
            }
          }
        }
      }
    }
  }
`;

export function rangeToDates(range: StatsRange, now = new Date()): { from: Date; to: Date } {
  const to = now;
  const from = new Date(now);
  const days = range === "7d" ? 7 : 30;
  from.setUTCDate(from.getUTCDate() - days);
  return { from, to };
}

function toShopifyQueryDate(d: Date): string {
  // Shopify search: created_at:>=YYYY-MM-DD
  return d.toISOString().slice(0, 10);
}

export type RawOrder = {
  total: number;
  currencyCode: string;
  lines: Array<{
    productId: string;
    title: string;
    quantity: number;
    revenue: number;
  }>;
};

/**
 * Agrega stats a partir de pedidos ya materializados (útil para tests).
 */
export function aggregateStats(
  shop: string,
  range: StatsRange,
  from: Date,
  to: Date,
  orders: RawOrder[],
): StoreStats {
  let totalSales = 0;
  let currencyCode = "USD";
  const byProduct = new Map<
    string,
    { productId: string; title: string; quantity: number; revenue: number }
  >();

  for (const order of orders) {
    totalSales += order.total;
    if (order.currencyCode) currencyCode = order.currencyCode;
    for (const line of order.lines) {
      const key = line.productId || line.title;
      const prev = byProduct.get(key) ?? {
        productId: line.productId || key,
        title: line.title,
        quantity: 0,
        revenue: 0,
      };
      prev.quantity += line.quantity;
      prev.revenue += line.revenue;
      byProduct.set(key, prev);
    }
  }

  const orderCount = orders.length;
  const aov = orderCount === 0 ? 0 : totalSales / orderCount;
  const topProducts = [...byProduct.values()]
    .sort((a, b) => b.revenue - a.revenue || b.quantity - a.quantity)
    .slice(0, 10);

  return {
    shop,
    range,
    from: from.toISOString(),
    to: to.toISOString(),
    currency: currencyCode,
    totalSales: round2(totalSales),
    orderCount,
    aov: round2(aov),
    topProducts: topProducts.map((p) => ({
      ...p,
      revenue: round2(p.revenue),
    })),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export async function fetchStoreStats(
  shopDomain: string,
  accessToken: string,
  range: StatsRange,
): Promise<StoreStats> {
  const { from, to } = rangeToDates(range);
  const queryFilter = `created_at:>=${toShopifyQueryDate(from)} created_at:<=${toShopifyQueryDate(to)} financial_status:paid`;

  const rawOrders: RawOrder[] = [];
  let cursor: string | null = null;
  let hasNext = true;
  let pages = 0;
  const MAX_PAGES = 40; // techo MVP (~2000 pedidos)

  while (hasNext && pages < MAX_PAGES) {
    pages += 1;
    const data: OrdersPage = await shopifyAdminGraphql<OrdersPage>(
      shopDomain,
      accessToken,
      ORDERS_QUERY,
      { query: queryFilter, cursor },
    );

    for (const edge of data.orders.edges) {
      const node = edge.node;
      const total = Number(node.totalPriceSet.shopMoney.amount);
      const currencyCode = node.totalPriceSet.shopMoney.currencyCode;
      const lines = node.lineItems.edges.map((le) => {
        const li = le.node;
        return {
          productId: li.product?.id ?? `title:${li.title}`,
          title: li.product?.title ?? li.title,
          quantity: li.quantity,
          revenue: Number(li.originalTotalSet.shopMoney.amount),
        };
      });
      rawOrders.push({ total, currencyCode, lines });
    }

    hasNext = data.orders.pageInfo.hasNextPage;
    cursor = data.orders.pageInfo.endCursor;
  }

  return aggregateStats(shopDomain, range, from, to, rawOrders);
}

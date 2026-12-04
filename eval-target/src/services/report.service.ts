import { OrderRepository } from '../repositories/order.repository';
import { ProductRepository } from '../repositories/product.repository';
import type { Order } from '../types';
import { addCents, formatCents } from '../utils/money';

export interface SalesSummary {
  orderCount: number;
  grossCents: number;
  averageOrderCents: number;
  formattedGross: string;
}

export interface TopProduct {
  productId: string;
  name: string;
  unitsSold: number;
}

export class ReportService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly products: ProductRepository,
  ) {}

  async salesSummary(from: Date, to: Date): Promise<SalesSummary> {
    const paid = await this.orders.listByStatus('paid');
    const inRange = paid.filter(
      (order) => order.createdAt >= from && order.createdAt <= to,
    );

    const grossCents = addCents(...inRange.map((order) => order.totalCents));
    const orderCount = inRange.length;

    return {
      orderCount,
      grossCents,
      averageOrderCents: orderCount === 0 ? 0 : Math.round(grossCents / orderCount),
      formattedGross: formatCents(grossCents),
    };
  }

  async topProducts(limit: number): Promise<TopProduct[]> {
    const paid = await this.orders.listByStatus('paid');
    const unitsByProduct = this.countUnits(paid);

    const ranked = [...unitsByProduct.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    const nameById = new Map<string, string>();
    for (const [productId] of ranked) {
      const product = await this.products.findById(productId);
      if (product) {
        nameById.set(productId, product.name);
      }
    }

    return ranked.map(([productId, unitsSold]) => ({
      productId,
      name: nameById.get(productId) ?? 'Unknown product',
      unitsSold,
    }));
  }

  private countUnits(orders: Order[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const order of orders) {
      for (const item of order.items) {
        counts.set(item.productId, (counts.get(item.productId) ?? 0) + item.quantity);
      }
    }
    return counts;
  }
}

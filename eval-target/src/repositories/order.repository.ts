import { getDatabase } from '../db/connection';
import { buildLimit } from '../db/query-builder';
import type { Order, OrderItem, OrderStatus } from '../types';

interface OrderRow {
  id: string;
  user_id: string;
  status: OrderStatus;
  subtotal_cents: number;
  discount_cents: number;
  tax_cents: number;
  shipping_cents: number;
  total_cents: number;
  created_at: Date;
}

interface OrderItemRow {
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price_cents: number;
}

function toOrder(row: OrderRow, items: OrderItem[]): Order {
  return {
    id: row.id,
    userId: row.user_id,
    items,
    status: row.status,
    subtotalCents: row.subtotal_cents,
    discountCents: row.discount_cents,
    taxCents: row.tax_cents,
    shippingCents: row.shipping_cents,
    totalCents: row.total_cents,
    createdAt: row.created_at,
  };
}

export class OrderRepository {
  async create(order: Order): Promise<void> {
    await getDatabase().transaction(async (tx) => {
      await tx.execute(
        'INSERT INTO orders (id, user_id, status, subtotal_cents, discount_cents, tax_cents, shipping_cents, total_cents, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          order.id,
          order.userId,
          order.status,
          order.subtotalCents,
          order.discountCents,
          order.taxCents,
          order.shippingCents,
          order.totalCents,
          order.createdAt,
        ],
      );

      for (const item of order.items) {
        await tx.execute(
          'INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents) VALUES (?, ?, ?, ?)',
          [order.id, item.productId, item.quantity, item.unitPriceCents],
        );
      }
    });
  }

  async findById(id: string): Promise<Order | null> {
    const rows = await getDatabase().query<OrderRow>(
      'SELECT * FROM orders WHERE id = ?',
      [id],
    );
    if (!rows[0]) {
      return null;
    }
    const items = await this.loadItems([id]);
    return toOrder(rows[0], items.get(id) ?? []);
  }

  async listByUser(userId: string, limit: number, offset: number): Promise<Order[]> {
    const rows = await getDatabase().query<OrderRow>(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC ${buildLimit(limit, offset)}`,
      [userId],
    );
    const orders: Order[] = [];
    for (const row of rows) {
      const items = await this.loadItems([row.id]);
      orders.push(toOrder(row, items.get(row.id) ?? []));
    }
    return orders;
  }

  async listByStatus(status: OrderStatus): Promise<Order[]> {
    const rows = await getDatabase().query<OrderRow>(
      'SELECT * FROM orders WHERE status = ?',
      [status],
    );
    const itemsByOrder = await this.loadItems(rows.map((row) => row.id));
    return rows.map((row) => toOrder(row, itemsByOrder.get(row.id) ?? []));
  }

  async updateStatus(id: string, status: OrderStatus): Promise<void> {
    await getDatabase().execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  }

  private async loadItems(orderIds: string[]): Promise<Map<string, OrderItem[]>> {
    const result = new Map<string, OrderItem[]>();
    if (orderIds.length === 0) {
      return result;
    }

    const rows = await getDatabase().query<OrderItemRow>(
      `SELECT * FROM order_items WHERE order_id IN (${orderIds.map(() => '?').join(', ')})`,
      orderIds,
    );

    for (const row of rows) {
      const list = result.get(row.order_id) ?? [];
      list.push({
        productId: row.product_id,
        quantity: row.quantity,
        unitPriceCents: row.unit_price_cents,
      });
      result.set(row.order_id, list);
    }
    return result;
  }
}

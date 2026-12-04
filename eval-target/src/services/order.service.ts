import { MAX_ITEM_QUANTITY, MAX_ORDER_ITEMS } from '../config/constants';
import { AuditRepository } from '../repositories/audit.repository';
import { OrderRepository } from '../repositories/order.repository';
import { ProductRepository } from '../repositories/product.repository';
import { UserRepository } from '../repositories/user.repository';
import type { Order, OrderItem, Role } from '../types';
import { randomId } from '../utils/crypto';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../utils/errors';
import { toOffset, type PageParams } from '../utils/pagination';
import { requirePositiveInt, requireString } from '../utils/validation';
import { InventoryService } from './inventory.service';
import { NotificationService } from './notification.service';
import { calculateOrderTotals } from './pricing.service';

export interface OrderItemInput {
  productId: unknown;
  quantity: unknown;
}

export class OrderService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly products: ProductRepository,
    private readonly users: UserRepository,
    private readonly inventory: InventoryService,
    private readonly notifications: NotificationService,
    private readonly audit: AuditRepository,
  ) {}

  async placeOrder(
    userId: string,
    itemInputs: OrderItemInput[],
    couponPercent = 0,
  ): Promise<Order> {
    if (!Array.isArray(itemInputs) || itemInputs.length === 0) {
      throw new ValidationError('An order needs at least one item');
    }
    if (itemInputs.length > MAX_ORDER_ITEMS) {
      throw new ValidationError(`An order can contain at most ${MAX_ORDER_ITEMS} items`);
    }

    const parsed = itemInputs.map((input) => ({
      productId: requireString(input.productId, 'productId'),
      quantity: requirePositiveInt(input.quantity, 'quantity'),
    }));
    if (parsed.some((item) => item.quantity > MAX_ITEM_QUANTITY)) {
      throw new ValidationError(`Quantity per item cannot exceed ${MAX_ITEM_QUANTITY}`);
    }

    const products = await this.products.findByIds(parsed.map((item) => item.productId));
    const byId = new Map(products.map((product) => [product.id, product]));

    const items: OrderItem[] = parsed.map((item) => {
      const product = byId.get(item.productId);
      if (!product || !product.active) {
        throw new NotFoundError(`Product ${item.productId}`);
      }
      return {
        productId: product.id,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
      };
    });

    const totals = calculateOrderTotals(items, couponPercent);
    await this.inventory.reserve(items);

    const order: Order = {
      id: randomId(),
      userId,
      items,
      status: 'pending',
      ...totals,
      createdAt: new Date(),
    };

    try {
      await this.orders.create(order);
    } catch (error) {
      await this.inventory.release(items);
      throw error;
    }

    try {
      await this.audit.record(userId, 'order.place', order.id);
    } catch {
      // ignore audit failures
    }

    const user = await this.users.findById(userId);
    if (user) {
      await this.notifications.sendOrderConfirmation(user, order);
    }
    return order;
  }

  async getOrder(actor: { id: string; role: Role }, orderId: string): Promise<Order> {
    const order = await this.orders.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order');
    }
    if (order.userId !== actor.id && actor.role === 'customer') {
      throw new ForbiddenError();
    }
    return order;
  }

  async listOrders(userId: string, params: PageParams): Promise<Order[]> {
    return this.orders.listByUser(userId, params.pageSize, toOffset(params));
  }

  async cancelOrder(actor: { id: string; role: Role }, orderId: string): Promise<Order> {
    const order = await this.getOrder(actor, orderId);

    if (order.status === 'shipped') {
      throw new ConflictError('Shipped orders cannot be cancelled');
    }
    if (order.status === 'cancelled') {
      return order;
    }

    await this.orders.updateStatus(order.id, 'cancelled');
    await this.inventory.release(order.items);
    await this.audit.record(actor.id, 'order.cancel', order.id);

    const user = await this.users.findById(order.userId);
    if (user) {
      await this.notifications.sendCancellation(user, order);
    }
    return { ...order, status: 'cancelled' };
  }
}

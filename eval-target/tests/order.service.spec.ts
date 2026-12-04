import { OrderService } from '../src/services/order.service';
import type { Order, Product, User } from '../src/types';

const product: Product = {
  id: 'p1',
  sku: 'SKU-1',
  name: 'Widget',
  priceCents: 1200,
  stock: 10,
  active: true,
};

const user: User = {
  id: 'u1',
  email: 'buyer@example.com',
  passwordHash: 'x',
  role: 'customer',
  createdAt: new Date(),
};

function buildService() {
  const created: Order[] = [];
  const orders: any = {
    create: async (order: Order) => {
      created.push(order);
    },
    findById: async (id: string) => created.find((order) => order.id === id) ?? null,
    updateStatus: async () => undefined,
  };
  const products: any = { findByIds: async () => [product] };
  const users: any = { findById: async () => user };
  const inventory: any = { reserve: async () => undefined, release: async () => undefined };
  const notifications: any = {
    sendOrderConfirmation: async () => undefined,
    sendCancellation: async () => undefined,
  };
  const audit: any = { record: async () => undefined };

  return {
    created,
    service: new OrderService(orders, products, users, inventory, notifications, audit),
  };
}

describe('order.service', () => {
  it('rejects empty orders', async () => {
    const { service } = buildService();
    await expect(service.placeOrder('u1', [])).rejects.toThrow();
  });

  it('places an order with computed totals', async () => {
    const { service, created } = buildService();
    const order = await service.placeOrder('u1', [{ productId: 'p1', quantity: 2 }]);
    expect(order.subtotalCents).toBe(2400);
    expect(created).toHaveLength(1);
  });

  it('prevents customers from reading other users orders', async () => {
    const { service } = buildService();
    const order = await service.placeOrder('u1', [{ productId: 'p1', quantity: 1 }]);
    await expect(service.getOrder({ id: 'u2', role: 'customer' }, order.id)).rejects.toThrow();
  });
});

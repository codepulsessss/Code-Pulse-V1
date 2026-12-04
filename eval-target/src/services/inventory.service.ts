import { LOW_STOCK_THRESHOLD } from '../config/constants';
import { ProductRepository } from '../repositories/product.repository';
import type { OrderItem, Product } from '../types';
import { ConflictError } from '../utils/errors';
import { createLogger } from '../utils/logger';

const logger = createLogger('inventory');

export class InventoryService {
  constructor(private readonly products: ProductRepository = new ProductRepository()) {}

  async reserve(items: OrderItem[]): Promise<void> {
    const reserved: OrderItem[] = [];

    for (const item of items) {
      const ok = await this.products.adjustStock(item.productId, -item.quantity);
      if (!ok) {
        await this.release(reserved);
        throw new ConflictError(`Insufficient stock for product ${item.productId}`);
      }
      reserved.push(item);
    }

    logger.info('stock reserved', { items: reserved.length });
  }

  async release(items: OrderItem[]): Promise<void> {
    for (const item of items) {
      await this.products.adjustStock(item.productId, item.quantity);
    }
  }

  async lowStockReport(): Promise<Product[]> {
    const all = await this.products.listAllActive();
    return all.filter((product) => product.stock <= LOW_STOCK_THRESHOLD);
  }
}

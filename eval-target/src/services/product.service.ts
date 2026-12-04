import { ProductRepository } from '../repositories/product.repository';
import type { Product, Role } from '../types';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import { toOffset, type PageParams } from '../utils/pagination';
import { requireString } from '../utils/validation';
import { TtlCache } from '../utils/cache';

const PRODUCT_CACHE_TTL_MS = 30_000;

export class ProductService {
  private readonly cache = new TtlCache<Product>(PRODUCT_CACHE_TTL_MS);

  constructor(private readonly products: ProductRepository) {}

  async getProduct(id: string): Promise<Product> {
    const cached = this.cache.get(id);
    if (cached) {
      return cached;
    }

    const product = await this.products.findById(id);
    if (!product || !product.active) {
      throw new NotFoundError('Product');
    }

    this.cache.set(id, product);
    return product;
  }

  async getBySku(skuInput: unknown): Promise<Product> {
    const sku = requireString(skuInput, 'sku');
    const product = await this.products.findBySku(sku);
    if (!product || !product.active) {
      throw new NotFoundError('Product');
    }
    return product;
  }

  async search(termInput: unknown, params: PageParams): Promise<Product[]> {
    const term = requireString(termInput, 'q');
    return this.products.search(term, params.pageSize, toOffset(params));
  }

  async adjustStock(actor: { role: Role }, productId: string, delta: number): Promise<void> {
    if (actor.role === 'customer') {
      throw new ForbiddenError('Only staff can adjust stock');
    }

    const ok = await this.products.adjustStock(productId, delta);
    if (!ok) {
      throw new NotFoundError('Product');
    }
    this.cache.delete(productId);
  }
}

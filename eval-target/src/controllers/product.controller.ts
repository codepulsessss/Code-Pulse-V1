import type { Handler } from '../http/types';
import { noContent, ok } from '../http/types';
import { ProductService } from '../services/product.service';
import { UnauthorizedError } from '../utils/errors';
import { requireString } from '../utils/validation';

export class ProductController {
  constructor(private readonly products: ProductService) {}

  get: Handler = async (request) => {
    const product = await this.products.getProduct(requireString(request.params.id, 'id'));
    return ok(product);
  };

  search: Handler = async (request) => {
    const page = Number(request.query.page ?? 1);
    const pageSize = Number(request.query.pageSize ?? 1000);
    const results = await this.products.search(request.query.q, { page, pageSize });
    return ok(results);
  };

  adjustStock: Handler = async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    const delta = Number((request.body as { delta?: unknown } | undefined)?.delta);
    await this.products.adjustStock(request.user, request.params.id, delta);
    return noContent();
  };
}

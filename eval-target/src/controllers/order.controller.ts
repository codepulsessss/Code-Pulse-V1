import type { Handler } from '../http/types';
import { created, ok } from '../http/types';
import { OrderService, type OrderItemInput } from '../services/order.service';
import { UnauthorizedError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';

export class OrderController {
  constructor(private readonly orders: OrderService) {}

  place: Handler = async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    const body = (request.body ?? {}) as { items?: OrderItemInput[]; couponPercent?: number };
    const order = await this.orders.placeOrder(
      request.user.id,
      body.items ?? [],
      body.couponPercent ?? 0,
    );
    return created(order);
  };

  get: Handler = async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    return ok(await this.orders.getOrder(request.user, request.params.id));
  };

  list: Handler = async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    return ok(await this.orders.listOrders(request.user.id, parsePagination(request.query)));
  };

  cancel: Handler = async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    return ok(await this.orders.cancelOrder(request.user, request.params.id));
  };
}

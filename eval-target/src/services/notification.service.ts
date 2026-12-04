import type { Order, User } from '../types';
import { createLogger } from '../utils/logger';
import { formatCents } from '../utils/money';
import { retry } from '../utils/retry';

const logger = createLogger('notifications');

export interface Mailer {
  send(to: string, subject: string, body: string): Promise<void>;
}

export class NotificationService {
  constructor(private readonly mailer: Mailer) {}

  async sendOrderConfirmation(user: User, order: Order): Promise<void> {
    const subject = `Order ${order.id} confirmed`;
    const body = [
      `Thanks for your order.`,
      `Items: ${order.items.length}`,
      `Total: ${formatCents(order.totalCents)}`,
    ].join('\n');

    try {
      await retry(() => this.mailer.send(user.email, subject, body), 3, 250);
    } catch (error) {
      logger.warn('order confirmation email failed', {
        orderId: order.id,
        reason: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async sendCancellation(user: User, order: Order): Promise<void> {
    try {
      await this.mailer.send(
        user.email,
        `Order ${order.id} cancelled`,
        `Your order total of ${formatCents(order.totalCents)} will be refunded.`,
      );
    } catch (error) {
      logger.warn('cancellation email failed', { orderId: order.id });
    }
  }
}

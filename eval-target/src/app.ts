import { loadEnv } from './config/env';
import { AuthController } from './controllers/auth.controller';
import { OrderController } from './controllers/order.controller';
import { ProductController } from './controllers/product.controller';
import { ReportController } from './controllers/report.controller';
import { UserController } from './controllers/user.controller';
import { Router } from './http/router';
import { requireAuth, requireRole } from './middleware/auth.middleware';
import { withErrorHandling } from './middleware/error-handler';
import { rateLimit } from './middleware/rate-limit.middleware';
import { AuditRepository } from './repositories/audit.repository';
import { OrderRepository } from './repositories/order.repository';
import { ProductRepository } from './repositories/product.repository';
import { UserRepository } from './repositories/user.repository';
import { AuthService } from './services/auth.service';
import { InventoryService } from './services/inventory.service';
import { NotificationService, type Mailer } from './services/notification.service';
import { OrderService } from './services/order.service';
import { ProductService } from './services/product.service';
import { ReportService } from './services/report.service';
import { UserService } from './services/user.service';

export function createApp(mailer: Mailer, env = loadEnv()) {
  const userRepo = new UserRepository();
  const productRepo = new ProductRepository();
  const orderRepo = new OrderRepository();
  const auditRepo = new AuditRepository();

  const auth = new AuthService(userRepo, env.jwtSecret);
  const userService = new UserService(userRepo, auditRepo);
  const productService = new ProductService(productRepo);
  const inventory = new InventoryService(productRepo);
  const notifications = new NotificationService(mailer);
  const orderService = new OrderService(
    orderRepo,
    productRepo,
    userRepo,
    inventory,
    notifications,
    auditRepo,
  );
  const reportService = new ReportService(orderRepo, productRepo);

  const authController = new AuthController(auth);
  const userController = new UserController(userService);
  const productController = new ProductController(productService);
  const orderController = new OrderController(orderService);
  const reportController = new ReportController(reportService, inventory);

  const router = new Router()
    .add('POST', '/auth/register', authController.register)
    .add('POST', '/auth/login', rateLimit(authController.login, 10))
    .add('GET', '/users/me', requireAuth(auth, userController.me))
    .add('GET', '/users', requireRole(auth, ['staff', 'admin'], userController.list))
    .add('PUT', '/users/:id/role', requireRole(auth, ['admin'], userController.changeRole))
    .add('GET', '/products/search', productController.search)
    .add('GET', '/products/:id', productController.get)
    .add('PUT', '/products/:id/stock', requireRole(auth, ['staff', 'admin'], productController.adjustStock))
    .add('POST', '/orders', requireAuth(auth, orderController.place))
    .add('GET', '/orders', requireAuth(auth, orderController.list))
    .add('GET', '/orders/:id', requireAuth(auth, orderController.get))
    .add('POST', '/orders/:id/cancel', requireAuth(auth, orderController.cancel))
    .add('GET', '/reports/sales', requireRole(auth, ['staff', 'admin'], reportController.sales))
    .add('GET', '/reports/top-products', requireRole(auth, ['staff', 'admin'], reportController.topProducts))
    .add('GET', '/reports/low-stock', requireRole(auth, ['staff', 'admin'], reportController.lowStock));

  return {
    handle: withErrorHandling((request) => router.handle(request)),
  };
}

export type Role = 'customer' | 'staff' | 'admin';

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  priceCents: number;
  stock: number;
  active: boolean;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPriceCents: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
  createdAt: Date;
}

export interface AuditEntry {
  id: string;
  actorId: string;
  action: string;
  target: string;
  createdAt: Date;
}

export interface OrderTotals {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'FULFILLED';

export interface OrderItem extends Record<string, unknown> {
  orderItemId: number;
  orderId: number;
  productId: number;
  productName?: string;
  sku?: string;
  imageUrl?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface SalesOrder extends Record<string, unknown> {
  orderId: number;
  orderNumber: string;
  customerId: number;
  customer?: { customerId: number; fullName: string; customerCode?: string };
  orderDate: string;
  orderStatus: OrderStatus;
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  items?: OrderItem[];
}

export interface CreateOrderPayload {
  customerId: number;
  items: Array<{ productId: number; quantity: number }>;
}

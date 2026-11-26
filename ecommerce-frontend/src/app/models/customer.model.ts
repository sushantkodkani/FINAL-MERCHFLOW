export interface Customer extends Record<string, unknown> {
  customerId: number;
  customerCode: string;
  fullName: string;
  email: string;
  phone: string;
  billingAddress: string;
  shippingAddress: string;
}

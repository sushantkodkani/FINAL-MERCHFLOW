import { OrderStatus } from './order.model';

export interface DashboardAnalyticsResponse {
  summary: {
    revenue: number;
    subtotal: number;
    taxAmount: number;
    confirmedOrders: number;
    fulfilledOrders: number;
    pendingOrders: number;
    totalOrders: number;
    totalCustomers: number;
    customersWithOrders: number;
    repeatCustomers: number;
    currentMonthRevenue: number;
    previousMonthRevenue: number;
    previousMonthComparisonAvailable: boolean;
  };
  monthly: DashboardMonthlyMetric[];
  categorySales: DashboardCategorySales[];
  orderStatuses: Array<{ status: OrderStatus; orderCount: number }>;
  topProducts: DashboardTopProduct[];
  recentOrders: DashboardRecentOrder[];
  inventory: {
    activeProductCount: number;
    outOfStockCount: number;
    lowStockCount: number;
    healthyStockCount: number;
    inventoryValue: number;
  };
  categoryInventory: DashboardCategoryInventory[];
}

export interface DashboardMonthlyMetric {
  period: string;
  label: string;
  revenue: number;
  orderCount: number;
  fulfilledOrders: number;
  activeCustomers: number;
  newCustomers: number;
}

export interface DashboardCategorySales {
  categoryId: number;
  categoryName: string;
  unitsSold: number;
  revenue: number;
}

export interface DashboardTopProduct {
  productId: number;
  sku: string;
  productName: string;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
  unitPrice: number;
  stockQuantity: number;
  unitsSold: number;
  revenue: number;
}

export interface DashboardRecentOrder {
  orderId: number;
  orderNumber: string;
  customerId: number;
  customerName: string;
  orderDate: string;
  grandTotal: number;
  orderStatus: OrderStatus;
}

export interface DashboardCategoryInventory {
  categoryId: number;
  categoryName: string;
  productCount: number;
  unitsInStock: number;
  inventoryValue: number;
}

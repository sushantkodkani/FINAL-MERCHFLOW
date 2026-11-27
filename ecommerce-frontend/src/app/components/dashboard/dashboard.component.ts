import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Category } from '../../models/category.model';
import { Customer } from '../../models/customer.model';
import { OrderStatus, SalesOrder } from '../../models/order.model';
import { Product } from '../../models/product.model';
import { DashboardService } from '../../services/dashboard.service';
import { OrderService } from '../../services/order.service';

interface DashboardSearchResult {
  label: string;
  detail: string;
  route: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly monthCount = 6;
  loading = true;
  savingStatus = false;
  error = '';
  products: Product[] = [];
  categories: Category[] = [];
  customers: Customer[] = [];
  orders: SalesOrder[] = [];
  searchTerm = '';
  searchResults: DashboardSearchResult[] = [];
  searchOpen = false;
  pendingStatusChange: { order: SalesOrder; status: OrderStatus } | null = null;
  activeTab: 'products' | 'orders' = 'products';
  quickCreateOpen = false;
  readonly selectedProductIds = new Set<number>();
  salesPeriod: '6m' | '12m' = '6m';
  private statusChangeSubscription?: Subscription;

  constructor(
    private readonly dashboard: DashboardService,
    private readonly orderService: OrderService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.statusChangeSubscription = this.orderService.statusChanged$.subscribe(() => this.loadSummary());
    this.loadSummary();
  }

  ngOnDestroy(): void {
    this.statusChangeSubscription?.unsubscribe();
  }

  @HostListener('window:focus')
  refreshWhenWindowFocused(): void {
    if (!this.loading) this.loadSummary();
  }

  get activeCategories(): number {
    return this.categories.filter((category) => category.active).length;
  }

  get lowStockProducts(): Product[] {
    return this.products.filter((product) => product.active && product.stockQuantity <= 5);
  }

  get pendingOrders(): SalesOrder[] {
    return this.orders.filter((order) => order.orderStatus === 'PENDING');
  }

  get recordedOrders(): SalesOrder[] {
    return this.orders.filter((order) => order.orderStatus !== 'CANCELLED');
  }

  get totalSales(): number {
    return this.recordedOrders.reduce((sum, order) => sum + Number(order.grandTotal || 0), 0);
  }

  get totalSubtotal(): number {
    return this.recordedOrders.reduce((sum, order) => sum + Number(order.subtotal || 0), 0);
  }

  get totalTax(): number {
    return this.recordedOrders.reduce((sum, order) => sum + Number(order.taxAmount || 0), 0);
  }

  get subtotalShare(): number {
    return this.totalSales ? (this.totalSubtotal / this.totalSales) * 100 : 0;
  }

  get taxShare(): number {
    return this.totalSales ? (this.totalTax / this.totalSales) * 100 : 0;
  }

  get salesAriaLabel(): string {
    return `Subtotal ${this.subtotalShare.toFixed(1)} percent, tax ${this.taxShare.toFixed(1)} percent`;
  }

  get months(): Array<{ date: Date; label: string; sales: number; orders: number; fulfilled: number }> {
    const now = new Date();
    const count = this.salesPeriod === '12m' ? 12 : 6;
    return Array.from({ length: count }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - count + index + 1, 1);
      const monthOrders = this.orders.filter((order) => {
        const orderDate = new Date(order.orderDate);
        return orderDate.getFullYear() === date.getFullYear() && orderDate.getMonth() === date.getMonth();
      });
      return {
        date,
        label: date.toLocaleDateString(undefined, { month: count === 12 ? 'short' : 'short' }),
        sales: monthOrders.filter((order) => order.orderStatus !== 'CANCELLED')
          .reduce((sum, order) => sum + Number(order.grandTotal || 0), 0),
        orders: monthOrders.length,
        fulfilled: monthOrders.filter((order) => order.orderStatus === 'FULFILLED').length,
      };
    });
  }

  get monthlySalesMax(): number {
    return Math.max(1, ...this.months.map((month) => month.sales));
  }

  get monthlyOrdersMax(): number {
    return Math.max(1, ...this.months.map((month) => month.orders));
  }

  get monthlyFulfilledMax(): number {
    return Math.max(1, ...this.months.map((month) => month.fulfilled));
  }

  get customerRetentionRate(): number {
    if (!this.customers.length) return 0;
    const purchasingCustomers = new Set(this.orders.map((order) => order.customerId));
    return Math.round((purchasingCustomers.size / this.customers.length) * 100);
  }

  get latestMonthOrders(): number {
    return this.months[this.months.length - 1]?.orders ?? 0;
  }

  get orderSplinePath(): string {
    const points = this.months.map((month, index) => ({
      x: 8 + (index * 284) / Math.max(this.months.length - 1, 1),
      y: 82 - (month.orders / this.monthlyOrdersMax) * 64,
    }));
    if (points.length < 2) return points.length ? `M ${points[0].x} ${points[0].y}` : '';
    return points.slice(0, -1).map((point, index) => {
      const next = points[index + 1];
      const previous = points[index - 1] ?? point;
      const afterNext = points[index + 2] ?? next;
      const control1 = {
        x: point.x + (next.x - previous.x) / 6,
        y: point.y + (next.y - previous.y) / 6,
      };
      const control2 = {
        x: next.x - (afterNext.x - point.x) / 6,
        y: next.y - (afterNext.y - point.y) / 6,
      };
      return `${index ? '' : `M ${point.x} ${point.y} `}C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${next.x} ${next.y}`;
    }).join(' ');
  }

  get topProducts(): Product[] {
    const sold = new Map<number, number>();
    for (const order of this.orders) {
      for (const item of order.items ?? []) {
        sold.set(item.productId, (sold.get(item.productId) ?? 0) + item.quantity);
      }
    }
    return [...this.products].sort((a, b) =>
      (sold.get(b.productId) ?? 0) - (sold.get(a.productId) ?? 0) || a.productName.localeCompare(b.productName),
    ).slice(0, 6);
  }

  get monthlyTrend(): { value: number; direction: 'up' | 'down' | 'flat' } {
    const lastTwo = this.months.slice(-2);
    if (lastTwo.length < 2 || lastTwo[0].sales === 0) return { value: 0, direction: 'flat' };
    const value = Math.round(((lastTwo[1].sales - lastTwo[0].sales) / lastTwo[0].sales) * 100);
    return { value: Math.abs(value), direction: value > 0 ? 'up' : value < 0 ? 'down' : 'flat' };
  }

  get greeting(): string {
    const hour = new Date().getHours();
    return hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  }

  salesBarHeight(value: number): number {
    return value > 0 ? Math.max(8, (value / this.monthlySalesMax) * 100) : 3;
  }

  fulfilledBarHeight(value: number): number {
    return value > 0 ? Math.max(8, (value / this.monthlyFulfilledMax) * 100) : 3;
  }

  retentionX(index: number): number {
    return 8 + (index * 284) / Math.max(this.months.length - 1, 1);
  }

  retentionY(value: number): number {
    return 82 - (value / this.monthlyOrdersMax) * 64;
  }

  soldQuantity(productId: number): number {
    return this.orders.reduce((total, order) =>
      total + (order.items ?? []).filter((item) => item.productId === productId)
        .reduce((sum, item) => sum + item.quantity, 0), 0);
  }

  toggleProductSelection(productId: number): void {
    if (this.selectedProductIds.has(productId)) this.selectedProductIds.delete(productId);
    else this.selectedProductIds.add(productId);
  }

  productCategory(product: Product): string {
    return product.categoryName ?? product.category?.categoryName ?? `Category #${product.categoryId}`;
  }

  stockClass(product: Product): string {
    return product.stockQuantity <= 0 ? 'stock-empty' : product.stockQuantity <= 5 ? 'stock-low' : 'stock-ok';
  }

  get statusChangeDetails(): string {
    if (!this.pendingStatusChange) return '';
    const { order, status } = this.pendingStatusChange;
    if (status === 'CONFIRMED') return 'Confirming this order deducts the ordered quantities from available inventory.';
    if (status === 'CANCELLED' && order.orderStatus === 'CONFIRMED') {
      return 'Cancelling a confirmed order restores its quantities to inventory.';
    }
    if (status === 'FULFILLED') return 'This marks the confirmed order as fulfilled.';
    return 'A pending order has not reserved stock.';
  }

  count(status: OrderStatus): number {
    return this.orders.filter((order) => order.orderStatus === status).length;
  }

  customerName(order: SalesOrder): string {
    return order.customer?.fullName ?? `Customer #${order.customerId}`;
  }

  openOrder(order: SalesOrder): void {
    void this.router.navigate(['/orders', order.orderId]);
  }

  updateSearch(value: string): void {
    this.searchTerm = value;
    const query = value.trim().toLowerCase();
    if (!query) {
      this.searchResults = [];
      this.searchOpen = false;
      return;
    }

    this.searchResults = [
      ...this.orders
        .filter((order) => order.orderNumber.toLowerCase().includes(query))
        .map((order) => ({ label: order.orderNumber, detail: `${this.customerName(order)} · Order`, route: `/orders/${order.orderId}` })),
      ...this.products
        .filter((product) => product.sku.toLowerCase().includes(query))
        .map((product) => ({ label: product.sku, detail: `${product.productName} · Product`, route: `/products?search=${encodeURIComponent(product.sku)}` })),
      ...this.customers
        .filter((customer) => customer.customerCode.toLowerCase().includes(query))
        .map((customer) => ({ label: customer.customerCode, detail: `${customer.fullName} · Customer`, route: `/customers?search=${encodeURIComponent(customer.customerCode)}` })),
    ].slice(0, 8);
    this.searchOpen = true;
  }

  goToSearchResult(result: DashboardSearchResult): void {
    this.searchOpen = false;
    this.searchTerm = '';
    void this.router.navigateByUrl(result.route);
  }

  closeSearchResults(): void {
    window.setTimeout(() => {
      this.searchOpen = false;
      this.changeDetector.markForCheck();
    }, 120);
  }

  requestStatusChange(order: SalesOrder, status: OrderStatus): void {
    if (order.orderStatus === status || !this.orderStatusOptions(order).includes(status)) return;
    this.pendingStatusChange = { order, status };
  }

  orderStatusOptions(order: SalesOrder): OrderStatus[] {
    if (order.orderStatus === 'PENDING') return ['PENDING', 'CONFIRMED', 'CANCELLED'];
    if (order.orderStatus === 'CONFIRMED') return ['CONFIRMED', 'FULFILLED', 'CANCELLED'];
    return [order.orderStatus];
  }

  confirmStatusChange(): void {
    const change = this.pendingStatusChange;
    if (!change || this.savingStatus) return;
    this.savingStatus = true;
    this.error = '';
    this.orderService.updateStatus(change.order.orderId, change.status).subscribe({
      next: () => {
        this.pendingStatusChange = null;
        this.savingStatus = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.pendingStatusChange = null;
        this.savingStatus = false;
        this.error = this.statusUpdateError(error);
        this.changeDetector.markForCheck();
      },
    });
  }

  private statusUpdateError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      console.error(`Dashboard order status update failed (HTTP ${error.status}): ${error.error?.message ?? error.message}`, error);
      return error.error?.message ?? `The order status update failed (HTTP ${error.status}). Check the current status and available stock.`;
    }
    console.error('Dashboard order status update failed:', error);
    return 'The requested order status change could not be saved. Check the backend connection and try again.';
  }

  cancelStatusChange(): void {
    if (!this.savingStatus) this.pendingStatusChange = null;
  }

  statusLabel(status: string): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
  }

  trackOrder(_index: number, order: SalesOrder): number {
    return order.orderId;
  }

  private loadSummary(): void {
    this.loading = true;
    this.dashboard.loadSummary().subscribe({
      next: (summary) => {
        this.products = summary.products;
        this.categories = summary.categories;
        this.customers = summary.customers;
        this.orders = [...summary.orders].sort(
          (left, right) => new Date(right.orderDate).getTime() - new Date(left.orderDate).getTime(),
        );
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'Could not load dashboard data. Confirm the Spring Boot API is running and its list endpoints are available.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}

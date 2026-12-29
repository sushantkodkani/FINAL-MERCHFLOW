import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NavigationEnd, Router } from '@angular/router';
import { catchError, filter, of } from 'rxjs';
import { environment } from '../environments/environment';
import { DashboardService } from './services/dashboard.service';
import { Category } from './models/category.model';
import { Customer } from './models/customer.model';
import { Product } from './models/product.model';
import { OrderStatus, SalesOrder } from './models/order.model';

interface GlobalSearchResult {
  label: string;
  detail: string;
  route: string;
  queryParams?: Record<string, string>;
}
@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.html',
})
export class App {
  @ViewChild('globalSearch') private globalSearchElement?: ElementRef<HTMLInputElement>;
  menuOpen = false;
  quickActionsOpen = false;
  maintenanceOpen = true;
  pageTitle = 'Dashboard';
  apiStatus: 'checking' | 'connected' | 'offline' = 'checking';
  products: Product[] = [];
  customers: Customer[] = [];
  orders: SalesOrder[] = [];
  searchTerm = '';
  searchOpen = false;
  searchResults: GlobalSearchResult[] = [];
  notificationOpen = false;

  constructor(
    private readonly router: Router,
    private readonly http: HttpClient,
    private readonly dashboard: DashboardService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {
    this.http.get<{ application: string; database: string }>(`${environment.apiBaseUrl}/health`).pipe(
      catchError(() => of(null)),
    ).subscribe((status) => {
      this.apiStatus = status?.application === 'UP' && status.database === 'UP' ? 'connected' : 'offline';
      this.changeDetector.markForCheck();
    });
    this.dashboard.loadSummary().pipe(catchError(() => of(null))).subscribe((summary) => {
      if (summary) {
        this.products = summary.products;
        this.customers = summary.customers;
        this.orders = [...summary.orders].sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
      }
      this.changeDetector.markForCheck();
    });
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      const path = this.router.url.split('?')[0];
      this.pageTitle = path.includes('categories') ? 'Categories'
        : path.includes('products') ? 'Products'
        : path.includes('customers') ? 'Customers'
        : path.includes('orders/new') ? 'Create order'
        : path.includes('orders/') ? 'Order details'
        : path.includes('orders') ? 'Orders'
        : path.includes('settings') ? 'Settings'
        : path.includes('profile') ? 'Account profile'
        : 'Dashboard';
    });
  }

  get recentOrders(): SalesOrder[] {
    return this.orders.slice(0, 5);
  }

  get lowStockCount(): number {
    return this.products.filter((product) => product.active && product.stockQuantity <= 20).length;
  }

  get stockAlerts(): Product[] {
    return this.products
      .filter((product) => product.active && product.stockQuantity <= 20)
      .sort((left, right) => left.stockQuantity - right.stockQuantity || left.productName.localeCompare(right.productName));
  }

  get actionRequiredOrders(): SalesOrder[] {
    return this.orders
      .filter((order) => order.orderStatus === 'PENDING' || order.orderStatus === 'CONFIRMED')
      .sort((left, right) => new Date(right.orderDate).getTime() - new Date(left.orderDate).getTime());
  }

  get notificationCount(): number {
    return this.stockAlerts.length + this.actionRequiredOrders.length;
  }

  stockAlertLabel(product: Product): string {
    return product.stockQuantity === 0
      ? 'Out of stock'
      : `Low stock · ${product.stockQuantity} left`;
  }

  orderActionLabel(order: SalesOrder): string {
    return order.orderStatus === 'PENDING'
      ? 'Pending order · confirmation or cancellation required'
      : 'Confirmed order · fulfilment or cancellation required';
  }

  count(status: OrderStatus): number {
    return this.orders.filter((order) => order.orderStatus === status).length;
  }

  activityLabel(order: SalesOrder): string {
    switch (order.orderStatus) {
      case 'CONFIRMED': return 'Order confirmed · stock reserved';
      case 'FULFILLED': return 'Order fulfilled';
      case 'CANCELLED': return 'Order cancelled';
      default: return 'New order received';
    }
  }

  updateSearch(value: string): void {
    this.searchTerm = value;
    const query = value.trim().toLowerCase();
    const productSearch = value.trim();
    this.searchResults = query ? [
      ...this.orders.filter((order) => order.orderNumber.toLowerCase().includes(query))
        .map((order) => ({ label: order.orderNumber, detail: 'Sales order', route: `/orders/${order.orderId}` })),
      ...this.products.filter((product) =>
        product.sku.toLowerCase().includes(query)
        || product.productName.toLowerCase().includes(query)
        || (product.description ?? '').toLowerCase().includes(query),
      ).map((product) => ({
        label: product.sku,
        detail: `${product.productName} · Product`,
        route: '/products',
        queryParams: { search: productSearch },
      })),
      ...this.customers.filter((customer) => customer.customerCode.toLowerCase().includes(query))
        .map((customer) => ({
          label: customer.customerCode,
          detail: `${customer.fullName} · Customer`,
          route: '/customers',
          queryParams: { search: customer.customerCode },
        })),
    ].slice(0, 8) : [];
    this.searchOpen = !!query;
  }

  closeSearchResults(): void {
    window.setTimeout(() => {
      this.searchOpen = false;
      this.changeDetector.markForCheck();
    }, 120);
  }

  focusSearch(): void {
    this.globalSearchElement?.nativeElement.focus();
  }
}

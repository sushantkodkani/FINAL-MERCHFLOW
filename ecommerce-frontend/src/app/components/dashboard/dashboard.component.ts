import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ChartData, ChartOptions } from 'chart.js';
import { Subscription } from 'rxjs';
import { Category } from '../../models/category.model';
import { Customer } from '../../models/customer.model';
import {
  DashboardAnalyticsResponse,
  DashboardMonthlyMetric,
  DashboardRecentOrder,
  DashboardTopProduct,
} from '../../models/dashboard-analytics.model';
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
  loading = true;
  savingStatus = false;
  error = '';
  analyticsError = '';
  analyticsLoading = false;
  products: Product[] = [];
  categories: Category[] = [];
  customers: Customer[] = [];
  orders: SalesOrder[] = [];
  recentOrders: DashboardRecentOrder[] = [];
  analytics: DashboardAnalyticsResponse | null = null;
  searchTerm = '';
  searchResults: DashboardSearchResult[] = [];
  searchOpen = false;
  pendingStatusChange: { order: DashboardRecentOrder; status: OrderStatus } | null = null;
  activeTab: 'products' | 'orders' = 'products';
  quickCreateOpen = false;
  readonly selectedProductIds = new Set<number>();
  salesPeriod: '6m' | '12m' = '6m';
  chartView: 'monthly' | 'categories' | 'statuses' = 'monthly';
  categoryMetric: 'revenue' | 'unitsSold' = 'revenue';
  salesChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  statusChartData: ChartData<'doughnut', number[], string> = { labels: [], datasets: [] };
  retentionChartData: ChartData<'line', number[], string> = { labels: [], datasets: [] };
  inventoryChartData: ChartData<'doughnut', number[], string> = { labels: [], datasets: [] };
  customerGrowthChartData: ChartData<'line', number[], string> = { labels: [], datasets: [] };
  private statusChangeSubscription?: Subscription;
  private analyticsSubscription?: Subscription;

  readonly salesChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 450 },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, color: '#6b7280', font: { size: 8 } },
      },
      tooltip: {
        callbacks: {
          label: (context) => context.dataset.label === 'Revenue'
            ? `Revenue: ${this.formatCurrency(Number(context.raw ?? 0))}`
            : `${context.dataset.label}: ${Number(context.raw ?? 0)}`,
        },
      },
    },
    scales: {
      yRevenue: {
        beginAtZero: true,
        position: 'left',
        ticks: { color: '#8b92a1', font: { size: 8 }, callback: (value) => this.formatCompactNumber(Number(value)) },
        grid: { color: '#edf0f5' },
      },
      yOrders: {
        beginAtZero: true,
        position: 'right',
        ticks: { color: '#8b92a1', font: { size: 8 }, precision: 0 },
        grid: { drawOnChartArea: false },
      },
      x: { ticks: { color: '#8b92a1', font: { size: 8 } }, grid: { display: false } },
    },
  };

  readonly categoryChartOptions: ChartOptions<'bar'> = {
    ...this.salesChartOptions,
    indexAxis: 'y',
    plugins: {
      ...this.salesChartOptions.plugins,
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => this.categoryMetric === 'revenue'
            ? `Revenue: ${this.formatCurrency(Number(context.raw ?? 0))}`
            : `Units sold: ${Number(context.raw ?? 0)}`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          color: '#8b92a1',
          font: { size: 8 },
          callback: (value) => this.categoryMetric === 'revenue'
            ? this.formatCompactNumber(Number(value))
            : Number(value),
        },
        grid: { color: '#edf0f5' },
      },
      y: { ticks: { color: '#8b92a1', font: { size: 8 } }, grid: { display: false } },
    },
  };

  readonly statusChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '66%',
    animation: { duration: 450 },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, color: '#6b7280', font: { size: 8 } },
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: ${Number(context.raw ?? 0)} orders`,
        },
      },
    },
  };

  readonly retentionChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 450 },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (context) => `${context.dataset.label}: ${Number(context.raw ?? 0)}` } },
    },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0, color: '#8b92a1', font: { size: 8 } }, grid: { color: '#edf0f5' } },
      x: { ticks: { color: '#8b92a1', font: { size: 8 } }, grid: { display: false } },
    },
  };

  readonly inventoryChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    animation: { duration: 450 },
    plugins: {
      legend: {
        position: 'right',
        labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, color: '#6b7280', font: { size: 8 } },
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: ${Number(context.raw ?? 0)} products`,
        },
      },
    },
  };

  readonly customerGrowthChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 450 },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, color: '#6b7280', font: { size: 8 } } },
      tooltip: { callbacks: { label: (context) => `${context.dataset.label}: ${Number(context.raw ?? 0)} customers` } },
    },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0, color: '#8b92a1', font: { size: 8 } }, grid: { color: '#edf0f5' } },
      x: { ticks: { color: '#8b92a1', font: { size: 8 } }, grid: { display: false } },
    },
  };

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
    this.analyticsSubscription?.unsubscribe();
  }

  @HostListener('window:focus')
  refreshWhenWindowFocused(): void {
    if (!this.loading) this.loadSummary();
  }

  get activeCategories(): number {
    return this.categories.filter((category) => category.active).length;
  }

  get lowStockProducts(): Product[] {
    return this.products.filter((product) => product.active && product.stockQuantity <= 20);
  }

  get pendingOrders(): SalesOrder[] {
    return this.orders.filter((order) => order.orderStatus === 'PENDING');
  }

  get totalSales(): number {
    return this.analytics?.summary.revenue ?? 0;
  }

  get totalSubtotal(): number {
    return this.analytics?.summary.subtotal ?? 0;
  }

  get totalTax(): number {
    return this.analytics?.summary.taxAmount ?? 0;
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

  get months(): DashboardMonthlyMetric[] {
    return this.analytics?.monthly ?? [];
  }

  get monthlyFulfilledMax(): number {
    return Math.max(1, ...this.months.map((month) => month.fulfilledOrders));
  }

  get customerRetentionRate(): number | null {
    const summary = this.analytics?.summary;
    if (!summary || summary.customersWithOrders === 0) return null;
    return (summary.repeatCustomers / summary.customersWithOrders) * 100;
  }

  get latestMonthActiveCustomers(): number {
    return this.months[this.months.length - 1]?.activeCustomers ?? 0;
  }

  get inventoryHealthAvailable(): boolean {
    const inventory = this.analytics?.inventory;
    return !!inventory && inventory.activeProductCount > 0;
  }

  get highestInventoryCategory(): string {
    return this.analytics?.categoryInventory[0]?.categoryName ?? 'No active inventory';
  }

  get topProducts(): DashboardTopProduct[] {
    return this.analytics?.topProducts ?? [];
  }

  get topProductUnitsMax(): number {
    return Math.max(1, ...this.topProducts.map((product) => product.unitsSold));
  }

  get monthlyTrend(): { value: number; direction: 'up' | 'down' | 'flat'; available: boolean } {
    const summary = this.analytics?.summary;
    if (!summary?.previousMonthComparisonAvailable) return { value: 0, direction: 'flat', available: false };
    const change = ((summary.currentMonthRevenue - summary.previousMonthRevenue) / summary.previousMonthRevenue) * 100;
    return {
      value: Math.abs(change),
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'flat',
      available: true,
    };
  }

  get chartSubtitle(): string {
    if (this.chartView === 'categories') return 'Sales by category in the selected period';
    if (this.chartView === 'statuses') return 'Recorded order statuses in the selected period';
    return 'Revenue excludes cancelled orders; order counts include all recorded orders';
  }

  get chartHasData(): boolean {
    if (!this.analytics) return false;
    if (this.chartView === 'categories') return this.analytics.categorySales.length > 0;
    if (this.chartView === 'statuses') return this.analytics.orderStatuses.some((status) => status.orderCount > 0);
    return this.months.some((month) => month.revenue > 0 || month.orderCount > 0);
  }

  get greeting(): string {
    const hour = new Date().getHours();
    return hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  }

  fulfilledBarHeight(value: number): number {
    return value > 0 ? Math.max(8, (value / this.monthlyFulfilledMax) * 100) : 3;
  }

  productSalesWidth(product: DashboardTopProduct): number {
    return this.topProductUnitsMax ? (product.unitsSold / this.topProductUnitsMax) * 100 : 0;
  }

  onSalesPeriodChange(value: string): void {
    if (value !== '6m' && value !== '12m') return;
    this.salesPeriod = value;
    this.loadAnalytics(value === '12m' ? 12 : 6);
  }

  onChartViewChange(value: string): void {
    if (value !== 'monthly' && value !== 'categories' && value !== 'statuses') return;
    this.chartView = value;
    this.updateCharts();
  }

  onCategoryMetricChange(value: string): void {
    if (value !== 'revenue' && value !== 'unitsSold') return;
    this.categoryMetric = value;
    this.updateCharts();
  }

  toggleProductSelection(productId: number): void {
    if (this.selectedProductIds.has(productId)) this.selectedProductIds.delete(productId);
    else this.selectedProductIds.add(productId);
  }

  productCategory(product: DashboardTopProduct | Product): string {
    if (product.categoryName) return product.categoryName;
    return 'category' in product && product.category?.categoryName
      ? product.category.categoryName
      : `Category #${product.categoryId}`;
  }

  stockClass(product: DashboardTopProduct | Product): string {
    return product.stockQuantity <= 0 ? 'stock-empty' : product.stockQuantity <= 20 ? 'stock-low' : 'stock-ok';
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
    const summary = this.analytics?.summary;
    if (!summary) return 0;
    if (status === 'PENDING') return summary.pendingOrders;
    if (status === 'CONFIRMED') return summary.confirmedOrders;
    if (status === 'FULFILLED') return summary.fulfilledOrders;
    return Math.max(0, summary.totalOrders - summary.pendingOrders - summary.confirmedOrders - summary.fulfilledOrders);
  }

  customerName(order: SalesOrder | DashboardRecentOrder): string {
    if ('customerName' in order && typeof order.customerName === 'string') return order.customerName;
    if ('customer' in order && order.customer && typeof order.customer === 'object'
      && 'fullName' in order.customer && typeof order.customer.fullName === 'string') {
      return order.customer.fullName;
    }
    return `Customer #${order.customerId}`;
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

  requestStatusChange(order: DashboardRecentOrder, status: OrderStatus): void {
    if (order.orderStatus === status || !this.orderStatusOptions(order).includes(status)) return;
    this.pendingStatusChange = { order, status };
  }

  orderStatusOptions(order: DashboardRecentOrder): OrderStatus[] {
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

  trackOrder(_index: number, order: DashboardRecentOrder): number {
    return order.orderId;
  }

  private loadSummary(): void {
    this.loading = true;
    this.error = '';
    this.dashboard.loadSummary().subscribe({
      next: (summary) => {
        this.products = summary.products;
        this.categories = summary.categories;
        this.customers = summary.customers;
        this.orders = [...summary.orders].sort(
          (left, right) => new Date(right.orderDate).getTime() - new Date(left.orderDate).getTime(),
        );
        this.loadAnalytics(this.salesPeriod === '12m' ? 12 : 6, false);
      },
      error: (error: unknown) => {
        console.error('Dashboard list data could not be loaded:', error);
        this.error = 'Could not load dashboard data. Confirm the Spring Boot API is running and its list endpoints are available.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadAnalytics(months: 6 | 12, showChartLoading = true): void {
    this.analyticsSubscription?.unsubscribe();
    this.analyticsLoading = showChartLoading;
    this.analyticsError = '';
    this.analyticsSubscription = this.dashboard.getDashboardAnalytics(months).subscribe({
      next: (analytics) => {
        this.analytics = analytics;
        this.recentOrders = analytics.recentOrders;
        this.updateCharts();
        this.analyticsLoading = false;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        console.error(`Dashboard analytics could not be loaded for ${months} months:`, error);
        this.analyticsError = 'Could not load analytics from the database. Retry by changing the period or refreshing the dashboard.';
        this.analyticsLoading = false;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  private updateCharts(): void {
    const months = this.months;
    if (this.chartView === 'categories') {
      this.salesChartData = {
        labels: this.analytics?.categorySales.map((category) => category.categoryName) ?? [],
        datasets: [{
          label: this.categoryMetric === 'revenue' ? 'Revenue' : 'Units sold',
          data: this.analytics?.categorySales.map((category) =>
            this.categoryMetric === 'revenue' ? category.revenue : category.unitsSold) ?? [],
          backgroundColor: '#8b6246',
          borderRadius: 4,
          maxBarThickness: 22,
        }],
      };
    } else {
      this.salesChartData = {
        labels: months.map((month) => month.label),
        datasets: [
          {
            label: 'Revenue',
            data: months.map((month) => month.revenue),
            backgroundColor: '#8b6246',
            borderRadius: 4,
            maxBarThickness: 18,
            yAxisID: 'yRevenue',
          },
          {
            label: 'Orders',
            data: months.map((month) => month.orderCount),
            backgroundColor: '#d9c7b5',
            borderRadius: 4,
            maxBarThickness: 18,
            yAxisID: 'yOrders',
          },
        ],
      };
    }

    this.statusChartData = {
      labels: this.analytics?.orderStatuses.map((status) => this.statusLabel(status.status)) ?? [],
      datasets: [{
        data: this.analytics?.orderStatuses.map((status) => status.orderCount) ?? [],
        backgroundColor: ['#c5a77d', '#8b6246', '#4c1d95', '#d98268'],
        borderColor: '#fff',
        borderWidth: 2,
      }],
    };

    this.retentionChartData = {
      labels: months.map((month) => month.label),
      datasets: [
        {
          label: 'Active customers',
          data: months.map((month) => month.activeCustomers),
          borderColor: '#4c1d95',
          backgroundColor: 'rgba(76, 29, 149, .14)',
          fill: true,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
        {
          label: 'New registrations',
          data: months.map((month) => month.newCustomers),
          borderColor: '#ad8969',
          backgroundColor: '#ad8969',
          fill: false,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
      ],
    };

    const inventory = this.analytics?.inventory;
    this.inventoryChartData = {
      labels: ['Healthy stock', 'Low stock', 'Out of stock'],
      datasets: [{
        data: inventory
          ? [inventory.healthyStockCount, inventory.lowStockCount, inventory.outOfStockCount]
          : [0, 0, 0],
        backgroundColor: ['#8b6246', '#d9c7b5', '#d98268'],
        borderColor: '#fff',
        borderWidth: 2,
      }],
    };

    this.customerGrowthChartData = {
      labels: months.map((month) => month.label),
      datasets: [{
        label: 'New registrations',
        data: months.map((month) => month.newCustomers),
        borderColor: '#4c1d95',
        backgroundColor: 'rgba(76, 29, 149, .14)',
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointHoverRadius: 5,
      }],
    };
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  }

  private formatCompactNumber(value: number): string {
    return new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }
}

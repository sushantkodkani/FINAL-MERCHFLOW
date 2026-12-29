import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormRecord, Validators } from '@angular/forms';
import { catchError, forkJoin, Observable, of, switchMap } from 'rxjs';
import { Category } from '../../models/category.model';
import { Customer } from '../../models/customer.model';
import { Product } from '../../models/product.model';
import { OrderItem, SalesOrder, OrderStatus } from '../../models/order.model';
import { CategoryService } from '../../services/category.service';
import { CustomerService } from '../../services/customer.service';
import { OrderSearchFilters, OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { resolveSampleStudioPhoto, resolveUnsplashProductImage } from '../../utils/product-image-resolver';

interface AdminRecord {
  [key: string]: unknown;
}

type EntityKind = 'categories' | 'products' | 'customers' | 'orders';
type FieldKind = 'text' | 'email' | 'number' | 'textarea' | 'checkbox' | 'status' | 'category' | 'image';
type CustomerSort =
  | 'customerCodeAsc' | 'customerCodeDesc'
  | 'fullNameAsc' | 'fullNameDesc'
  | 'customerIdAsc'
  | 'emailAsc' | 'emailDesc'
  | 'phoneAsc' | 'phoneDesc'
  | 'ordersHigh' | 'ordersLow';

interface FormField {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  min?: number;
  minLength?: number;
  maxLength?: number;
}

interface EntityConfig {
  title: string;
  description: string;
  singular: string;
  idKey: string;
  searchKeys: string[];
  columns: Array<{ key: string; label: string }>;
  fields: FormField[];
  canCreate: boolean;
  canDelete: boolean;
}

@Component({
  selector: 'app-data-page',
  standalone: false,
  templateUrl: './data-page.component.html',
  styleUrl: './data-page.component.css',
})
export class DataPageComponent implements OnInit {
  readonly form: FormRecord<FormControl<string | number | boolean | null>> = new FormRecord({});
  kind: EntityKind = 'categories';
  config!: EntityConfig;
  rows: AdminRecord[] = [];
  availableCategories: Category[] = [];
  categoryProducts: Product[] = [];
  customerRecords: Customer[] = [];
  customerOrders: SalesOrder[] = [];
  filteredRows: AdminRecord[] = [];
  search = '';
  loading = true;
  saving = false;
  error = '';
  deleteError = '';
  notice = '';
  modalOpen = false;
  modalMode: 'create' | 'edit' | 'view' | 'delete' | 'deactivate' | 'activate' = 'view';
  selected: AdminRecord | null = null;
  orderStatuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'FULFILLED', 'CANCELLED'];
  private createOnLoadRequested = false;
  private editOnLoadRequested: number | null = null;
  private deleteOnLoadRequested: number | null = null;
  filterMode = '';
  statusFilter = '';
  focusedCategoryId: number | null = null;
  categorySort: 'nameAsc' | 'nameDesc' | 'productsHigh' | 'productsLow' = 'nameAsc';
  categoryFiltersExpanded = false;
  selectedCustomerId: number | null = null;
  readonly selectedCustomerIds = new Set<number>();
  customerSort: CustomerSort = 'customerCodeAsc';
  copyShippingFromBilling = false;
  customerCodeDuplicate = false;
  orderSearchField: 'orderNumber' | 'customerCode' | 'customerName' = 'orderNumber';
  orderSearchText = '';
  orderSort: 'newest' | 'oldest' | 'totalHigh' | 'totalLow' = 'newest';
  ordersFiltersExpanded = false;
  orderFromDate = '';
  orderTillDate = '';
  readonly selectedOrderCustomerIds = new Set<number>();
  readonly selectedOrderStatuses = new Set<OrderStatus>();
  readonly selectedOrderIds = new Set<number>();
  totalOrdersCount = 0;
  allOrderRecords: AdminRecord[] = [];
  pendingOrderStatus: OrderStatus | null = null;
  pendingOrder: AdminRecord | null = null;
  orderStatusSaving = false;
  productView: 'table' | 'grid' = 'grid';
  filtersExpanded = true;
  readonly selectedCategoryIds = new Set<number>();
  readonly favoriteProductIds = new Set<number>();
  readonly selectedProductIds = new Set<number>();
  minPrice: number | null = null;
  maxPrice: number | null = null;
  imageFile: File | null = null;
  previewImageUrl = '';
  private previewObjectUrl = '';
  private orderSearchRequestId = 0;
  private syncingOrderQueryParams = false;

  private readonly configs: Record<EntityKind, EntityConfig> = {
    categories: {
      title: 'Categories',
      description: 'Organize your products into clear, manageable collections.',
      singular: 'category',
      idKey: 'categoryId',
      searchKeys: ['categoryId', 'categoryName', 'description'],
      columns: [{ key: 'categoryName', label: 'CATEGORY' }, { key: 'description', label: 'DESCRIPTION' }, { key: 'active', label: 'STATUS' }],
      fields: [
        { key: 'categoryName', label: 'Category name', kind: 'text', required: true, minLength: 2, maxLength: 100 },
        { key: 'description', label: 'Description', kind: 'textarea', maxLength: 500 },
        { key: 'active', label: 'Active category', kind: 'checkbox' },
      ],
      canCreate: true,
      canDelete: true,
    },
    products: {
      title: 'Products',
      description: 'Manage product information, pricing and available stock.',
      singular: 'product',
      idKey: 'productId',
      searchKeys: ['productName', 'sku', 'description'],
      columns: [{ key: 'productSummary', label: 'PRODUCT' }, { key: 'categoryName', label: 'CATEGORY' }, { key: 'unitPrice', label: 'PRICE' }, { key: 'stockQuantity', label: 'STOCK' }, { key: 'active', label: 'STATUS' }],
      fields: [
        { key: 'sku', label: 'SKU', kind: 'text', required: true, maxLength: 50 },
        { key: 'productName', label: 'Product name', kind: 'text', required: true, minLength: 2, maxLength: 150 },
        { key: 'categoryId', label: 'Category', kind: 'category', required: true },
        { key: 'unitPrice', label: 'Unit price', kind: 'number', required: true, min: 0.01 },
        { key: 'stockQuantity', label: 'Available quantity', kind: 'number', required: true, min: 0 },
        { key: 'description', label: 'Description', kind: 'textarea', maxLength: 1000 },
        { key: 'imageUrl', label: 'Product image', kind: 'image', maxLength: 500 },
        { key: 'active', label: 'Active product', kind: 'checkbox' },
      ],
      canCreate: true,
      canDelete: true,
    },
    customers: {
      title: 'Customers',
      description: 'Maintain customer contact and address information.',
      singular: 'customer',
      idKey: 'customerId',
      searchKeys: ['customerId', 'customerCode', 'fullName', 'email', 'phone'],
      columns: [{ key: 'customerCode', label: 'CUSTOMER CODE' }, { key: 'fullName', label: 'CUSTOMER' }, { key: 'email', label: 'EMAIL' }, { key: 'phone', label: 'PHONE' }],
      fields: [
        { key: 'customerCode', label: 'Customer code', kind: 'text', required: true, maxLength: 50 },
        { key: 'fullName', label: 'Full name', kind: 'text', required: true, minLength: 2, maxLength: 150 },
        { key: 'email', label: 'Email address', kind: 'email', required: true, maxLength: 254 },
        { key: 'phone', label: 'Phone number', kind: 'text', required: true, maxLength: 30 },
        { key: 'billingAddress', label: 'Billing address', kind: 'textarea', required: true, maxLength: 500 },
        { key: 'shippingAddress', label: 'Shipping address', kind: 'textarea', required: true, maxLength: 500 },
      ],
      canCreate: true,
      canDelete: true,
    },
    orders: {
      title: 'Orders',
      description: 'Review order activity and update fulfilment status.',
      singular: 'order',
      idKey: 'orderId',
      searchKeys: ['orderNumber', 'customerName', 'orderStatus'],
      columns: [{ key: 'orderNumber', label: 'ORDER' }, { key: 'customerName', label: 'CUSTOMER' }, { key: 'orderDate', label: 'DATE' }, { key: 'grandTotal', label: 'TOTAL' }, { key: 'orderStatus', label: 'STATUS' }],
      fields: [{ key: 'orderStatus', label: 'Order status', kind: 'status', required: true }],
      canCreate: false,
      canDelete: false,
    },
  };

  constructor(
    private readonly route: ActivatedRoute,
    private readonly categories: CategoryService,
    private readonly products: ProductService,
    private readonly customers: CustomerService,
    private readonly orders: OrderService,
    private readonly changeDetector: ChangeDetectorRef,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      if (params.has('color')) {
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { color: null },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        });
      }
      this.filterMode = params.get('filter') ?? '';
      this.statusFilter = params.get('status') ?? '';
      this.search = params.get('search') ?? '';
      const requestedCustomerSort = params.get('sort') ?? '';
      this.customerSort = this.isCustomerSort(requestedCustomerSort) ? requestedCustomerSort : 'customerCodeAsc';
      const requestedCategoryId = Number(params.get('categoryId'));
      if (Number.isInteger(requestedCategoryId) && requestedCategoryId > 0) {
        this.selectedCategoryIds.clear();
        this.selectedCategoryIds.add(requestedCategoryId);
      }
      const requestedStatuses = params.getAll('statuses');
      const statusValues = requestedStatuses.length ? requestedStatuses : (params.get('status') ?? '').split(',');
      this.selectedOrderStatuses.clear();
      statusValues.filter(Boolean).forEach((value) => {
        const status = value.toUpperCase() as OrderStatus;
        if (this.orderStatuses.includes(status)) this.selectedOrderStatuses.add(status);
      });
      this.selectedOrderCustomerIds.clear();
      params.getAll('customerIds').forEach((value) => {
        const id = Number(value);
        if (Number.isInteger(id) && id > 0) this.selectedOrderCustomerIds.add(id);
      });
      this.orderFromDate = params.get('fromDate') ?? '';
      this.orderTillDate = params.get('tillDate') ?? '';
      this.orderSearchText = params.get('searchQuery') ?? params.get('search') ?? '';
      const searchField = params.get('searchField');
      this.orderSearchField = searchField === 'customerCode' || searchField === 'customerName' ? searchField : 'orderNumber';
      const editId = Number(params.get('edit'));
      this.editOnLoadRequested = Number.isInteger(editId) && editId > 0 ? editId : null;
      const deleteId = Number(params.get('delete'));
      this.deleteOnLoadRequested = Number.isInteger(deleteId) && deleteId > 0 ? deleteId : null;
      if (this.config) this.applySearch();
      if (this.kind === 'orders' && !this.syncingOrderQueryParams) this.fetchOrders();
      if (params.get('create') === '1') {
        this.createOnLoadRequested = true;
        this.openRequestedCreate();
      }
      this.openRequestedEdit();
      this.openRequestedDelete();
    });
    this.route.data.subscribe((data) => {
      const kind = data['kind'] as EntityKind;
      this.kind = kind;
      this.config = this.configs[kind];
      if (kind !== 'products') this.createOnLoadRequested = false;
      this.load();
    });
  }

  load(): void {
    this.loading = true;
    this.error = '';
    const orderRows = this.kind === 'orders'
      ? this.orders.getOrders(this.orderFilterParams()).pipe(catchError((error: unknown) => {
        this.reportRequestError('Load filtered orders', error);
        this.error = 'Unable to load orders. Check the backend connection and try again.';
        return of([] as SalesOrder[]);
      }))
      : this.list();
    const allOrders = this.kind === 'orders'
      ? this.orders.getOrders().pipe(catchError((error: unknown) => {
        this.reportRequestError('Load order count', error);
        this.error = 'Unable to load the total order count. Check the backend connection and try again.';
        return of([] as SalesOrder[]);
      }))
      : of([] as SalesOrder[]);
    const customers = this.kind === 'orders'
      ? this.customers.getCustomers().pipe(catchError((error: unknown) => {
        this.reportRequestError('Load order customers', error);
        this.error = 'Orders loaded, but the customer filter could not be loaded. Retry to try again.';
        return of([] as Customer[]);
      }))
      : of([] as Customer[]);
    forkJoin({
      rows: orderRows,
      allOrders,
      categories: this.kind === 'products' || this.kind === 'categories' ? this.categories.getAll() : of([] as Category[]),
      products: this.kind === 'categories' ? this.products.getAll() : of([] as Product[]),
      customers,
      customerOrders: this.kind === 'customers' ? this.orders.getAll() : of([] as SalesOrder[]),
    }).subscribe({
      next: (result) => {
        this.availableCategories = result.categories;
        this.categoryProducts = result.products;
        this.customerRecords = result.customers;
        this.customerOrders = result.customerOrders;
        if (this.kind === 'orders') {
          this.allOrderRecords = result.allOrders.map((row) => this.normalize(row));
          this.totalOrdersCount = this.allOrderRecords.length;
        }
        this.rows = result.rows.map((row) => this.normalize(row));
        this.applySearch();
        if (this.kind === 'customers' && !this.rows.some((row) => Number(row['customerId']) === this.selectedCustomerId)) {
          this.selectedCustomerId = this.rows.length ? Number(this.rows[0]['customerId']) : null;
        }
        this.loading = false;
        this.openRequestedCreate();
        this.openRequestedEdit();
        this.openRequestedDelete();
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.reportRequestError(`Load ${this.config.title.toLowerCase()}`, error);
        this.error = this.kind === 'orders' && this.orders.errorMessage
          ? this.orders.errorMessage
          : `Unable to load ${this.config.title.toLowerCase()}. Check the backend connection and try again.`;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  private reportRequestError(operation: string, error: unknown): void {
    if (error instanceof HttpErrorResponse) {
      const backendMessage = error.error?.message ?? error.message;
      console.error(`${operation} failed (HTTP ${error.status}): ${backendMessage}`, error);
      return;
    }
    console.error(`${operation} failed:`, error);
  }

  applySearch(): void {
    if (this.kind === 'orders') {
      this.filteredRows = this.rows;
      return;
    }
    const query = this.search.trim().toLowerCase();
    const filtered = this.rows.filter((row) => {
      if (this.kind !== 'orders' && this.statusFilter && String(row['orderStatus'] ?? '') !== this.statusFilter) return false;
      if (this.kind === 'customers' && this.filterMode === 'with-orders' && !this.customerOrderCount(Number(row['customerId']))) return false;
      if (this.filterMode === 'low-stock' && (row['active'] !== true || Number(row['stockQuantity'] ?? Infinity) > 20)) return false;
      if (this.filterMode === 'out-of-stock' && (row['active'] !== true || Number(row['stockQuantity'] ?? 0) > 0)) return false;
      if (this.filterMode === 'active' && row['active'] !== true) return false;
      if (this.filterMode === 'inactive' && row['active'] === true) return false;
      if (this.selectedCategoryIds.size && !this.selectedCategoryIds.has(Number(row['categoryId']))) return false;
      const price = Number(row['unitPrice'] ?? 0);
      if (this.minPrice !== null && price < this.minPrice) return false;
      if (this.maxPrice !== null && price > this.maxPrice) return false;
      return !query || this.config.searchKeys.some((key) => String(row[key] ?? '').toLowerCase().includes(query));
    });
    this.filteredRows = this.kind === 'customers'
      ? filtered.sort((left, right) => this.compareCustomers(left, right))
      : filtered;
  }

  get selectedCustomer(): AdminRecord | null {
    return this.rows.find((row) => Number(row['customerId']) === this.selectedCustomerId) ?? null;
  }

  get selectedCustomerOrders(): SalesOrder[] {
    if (!this.selectedCustomerId) return [];
    return this.customerOrders
      .filter((order) => order.customerId === this.selectedCustomerId)
      .sort((left, right) => new Date(right.orderDate).getTime() - new Date(left.orderDate).getTime())
      .slice(0, 5);
  }

  get customersWithOrdersCount(): number {
    return this.rows.filter((row) => this.customerHasOrders(Number(row['customerId']))).length;
  }

  get allVisibleCustomersSelected(): boolean {
    return this.filteredRows.length > 0 && this.filteredRows.every((row) => this.isCustomerSelected(row));
  }

  toggleAllCustomers(checked: boolean): void {
    this.filteredRows.forEach((row) => this.toggleCustomerSelection(row, checked));
  }

  selectCustomer(row: AdminRecord): void {
    this.selectedCustomerId = Number(row['customerId']);
  }

  customerInitials(row: AdminRecord): string {
    return String(row['fullName'] ?? 'Customer')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  customerId(row: AdminRecord): number {
    return Number(row['customerId']);
  }

  customerAvatarIndex(row: AdminRecord): number {
    return this.customerId(row) % 5;
  }

  customerOrderCount(customerId: number): number {
    return this.customerOrders.filter((order) => order.customerId === customerId).length;
  }

  private compareCustomers(left: AdminRecord, right: AdminRecord): number {
    const text = (key: string, descending: boolean): number => {
      const result = String(left[key] ?? '').localeCompare(String(right[key] ?? ''), undefined, { sensitivity: 'base' });
      return descending ? -result : result;
    };
    const number = (key: string, descending: boolean): number => {
      const result = Number(left[key] ?? 0) - Number(right[key] ?? 0);
      return descending ? -result : result;
    };
    switch (this.customerSort) {
      case 'customerCodeAsc': return text('customerCode', false);
      case 'customerCodeDesc': return text('customerCode', true);
      case 'fullNameAsc': return text('fullName', false);
      case 'fullNameDesc': return text('fullName', true);
      case 'customerIdAsc': return number('customerId', false);
      case 'emailAsc': return text('email', false);
      case 'emailDesc': return text('email', true);
      case 'phoneAsc': return text('phone', false);
      case 'phoneDesc': return text('phone', true);
      case 'ordersHigh': return this.customerOrderCount(Number(right['customerId'])) - this.customerOrderCount(Number(left['customerId']));
      case 'ordersLow': return this.customerOrderCount(Number(left['customerId'])) - this.customerOrderCount(Number(right['customerId']));
    }
  }

  private isCustomerSort(value: string): value is CustomerSort {
    switch (value) {
      case 'customerCodeAsc': case 'customerCodeDesc':
      case 'fullNameAsc': case 'fullNameDesc':
      case 'customerIdAsc':
      case 'emailAsc': case 'emailDesc':
      case 'phoneAsc': case 'phoneDesc':
      case 'ordersHigh': case 'ordersLow':
        return true;
      default:
        return false;
    }
  }

  customerHasOrders(customerId: number): boolean {
    return this.customerOrderCount(customerId) > 0;
  }

  sameCustomerAddress(row: AdminRecord): boolean {
    return String(row['billingAddress'] ?? '').trim().toLowerCase() === String(row['shippingAddress'] ?? '').trim().toLowerCase();
  }

  toggleCustomerSelection(row: AdminRecord, checked: boolean): void {
    const id = Number(row['customerId']);
    if (checked) this.selectedCustomerIds.add(id);
    else this.selectedCustomerIds.delete(id);
  }

  isCustomerSelected(row: AdminRecord): boolean {
    return this.selectedCustomerIds.has(Number(row['customerId']));
  }

  copyCustomerField(value: unknown): void {
    const text = String(value ?? '');
    if (text) void navigator.clipboard?.writeText(text);
  }

  setCustomerSort(value: CustomerSort): void {
    this.customerSort = value;
    this.applySearch();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { sort: value },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  clearCustomerInspector(): void {
    this.selectedCustomerId = null;
  }

  setCopyShippingFromBilling(checked: boolean): void {
    this.copyShippingFromBilling = checked;
    if (checked) {
      this.form.controls['shippingAddress']?.setValue(String(this.form.controls['billingAddress']?.value ?? ''));
    }
  }

  onBillingAddressChange(value: string): void {
    if (this.copyShippingFromBilling) this.form.controls['shippingAddress']?.setValue(value);
  }

  customerDeleteMessage(customerId: number): string {
    const count = this.customerOrderCount(customerId);
    return count
      ? `Cannot delete this customer because ${count} sales order${count === 1 ? '' : 's'} reference the record.`
      : 'Delete this customer? This action cannot be undone.';
  }

  toggleCategoryFilter(categoryId: number, checked: boolean): void {
    if (checked) this.selectedCategoryIds.add(categoryId);
    else this.selectedCategoryIds.delete(categoryId);
    this.applySearch();
  }

  focusCategory(row: AdminRecord): void {
    this.focusedCategoryId = Number(row['categoryId']);
  }

  openCategoryProducts(row: AdminRecord): void {
    const categoryId = this.categoryId(row);
    this.focusedCategoryId = categoryId;
    void this.router.navigate(['/products'], {
      queryParams: { categoryId },
    });
  }

  categoryProductCount(categoryId: number): number {
    return this.categoryProducts.filter((product) => Number(product.categoryId) === categoryId).length;
  }

  categoryId(row: AdminRecord): number {
    return Number(row['categoryId']);
  }

  productsForCategory(categoryId: number): Product[] {
    return this.categoryProducts.filter((product) => Number(product.categoryId) === categoryId);
  }

  get sortedCategoryRows(): AdminRecord[] {
    return [...this.filteredRows].sort((left, right) => {
      if (this.categorySort === 'productsHigh' || this.categorySort === 'productsLow') {
        const difference = this.categoryProductCount(this.categoryId(left)) - this.categoryProductCount(this.categoryId(right));
        return this.categorySort === 'productsHigh' ? -difference : difference;
      }

      const difference = String(left['categoryName'] ?? '').localeCompare(String(right['categoryName'] ?? ''));
      return this.categorySort === 'nameAsc' ? difference : -difference;
    });
  }

  categoryStatusCount(active: boolean): number {
    return this.rows.filter((row) => row['active'] === active).length;
  }

  categoryPreviewProduct(categoryId: number): Product | null {
    return this.productsForCategory(categoryId)[0] ?? null;
  }

  categoryCardImage(row: AdminRecord): string | null {
    if (String(row['categoryName'] ?? '').trim().toLowerCase() === 'kitchenware') {
      return 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=85';
    }
    return this.categoryPreviewProduct(this.categoryId(row))?.imageUrl ?? null;
  }

  categoryCardAlt(row: AdminRecord): string {
    if (String(row['categoryName'] ?? '').trim().toLowerCase() === 'kitchenware') return 'Kitchen utensils';
    return this.categoryPreviewProduct(this.categoryId(row))?.productName ?? String(row['categoryName'] ?? 'Category');
  }

  exportCategories(): void {
    const columns = ['Category ID', 'Category Name', 'Description', 'Product Count', 'Status'];
    const values = this.sortedCategoryRows.map((row) => [
      this.categoryId(row),
      row['categoryName'],
      row['description'],
      this.categoryProductCount(this.categoryId(row)),
      row['active'] === true ? 'Active' : 'Inactive',
    ]);
    const csv = [columns, ...values]
      .map((record) => record.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'categories.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  openCategoryActivation(row: AdminRecord): void {
    this.selected = row;
    this.modalMode = row['active'] === true ? 'deactivate' : 'activate';
    this.modalOpen = true;
  }

  updateCategoryActivation(): void {
    if (!this.selected || this.saving || this.kind !== 'categories') return;
    const categoryId = Number(this.selected['categoryId']);
    const wasActive = this.selected['active'] === true;
    const payload: Partial<Category> = {
      categoryName: String(this.selected['categoryName'] ?? ''),
      description: String(this.selected['description'] ?? ''),
      active: !wasActive,
    };
    this.saving = true;
    this.categories.update(categoryId, payload).subscribe({
      next: () => {
        this.saving = false;
        this.closeModal();
        this.notice = `Category ${wasActive ? 'deactivated' : 'activated'} successfully.`;
        this.load();
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.saving = false;
        this.error = `Could not ${wasActive ? 'deactivate' : 'activate'} this category. Check the backend response and try again.`;
        this.changeDetector.markForCheck();
      },
    });
  }

  isCategorySelected(categoryId: number): boolean {
    return this.selectedCategoryIds.has(categoryId);
  }

  productCountForCategory(categoryId: number): number {
    return this.rows.filter((row) => Number(row['categoryId']) === categoryId).length;
  }

  resetCatalogueFilters(): void {
    this.selectedCategoryIds.clear();
    this.minPrice = null;
    this.maxPrice = null;
    this.filterMode = '';
    this.search = '';
    this.applySearch();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { filter: null, search: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  get activeCatalogueFilterCount(): number {
    return this.selectedCategoryIds.size
      + Number(this.minPrice !== null)
      + Number(this.maxPrice !== null)
      + Number(!!this.filterMode)
      + Number(!!this.search.trim());
  }

  toggleFavorite(row: AdminRecord): void {
    const id = this.rowId(row);
    if (this.favoriteProductIds.has(id)) this.favoriteProductIds.delete(id);
    else this.favoriteProductIds.add(id);
  }

  isFavorite(row: AdminRecord): boolean {
    return this.favoriteProductIds.has(this.rowId(row));
  }

  toggleProductSelection(row: AdminRecord, checked: boolean): void {
    const id = this.rowId(row);
    if (checked) this.selectedProductIds.add(id);
    else this.selectedProductIds.delete(id);
  }

  isProductSelected(row: AdminRecord): boolean {
    return this.selectedProductIds.has(this.rowId(row));
  }

  openInventoryEdit(row: AdminRecord): void {
    this.openEdit(row);
    window.setTimeout(() => document.getElementById('stockQuantity')?.focus(), 0);
  }

  setFilter(value: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { filter: value || null, ...(this.kind === 'categories' || this.kind === 'customers' ? { search: this.search || null } : {}) },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  setStatusFilter(value: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { status: value || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  setOrderStatusSelection(status: OrderStatus, checked: boolean): void {
    if (checked) this.selectedOrderStatuses.add(status);
    else this.selectedOrderStatuses.delete(status);
    this.applyOrderFilters();
  }

  selectOrderStatusTab(status: OrderStatus | null): void {
    this.selectedOrderStatuses.clear();
    if (status) this.selectedOrderStatuses.add(status);
    this.applyOrderFilters();
  }

  orderStatusCount(status: OrderStatus): number {
    return this.allOrderRecords.filter((row) => row['orderStatus'] === status).length;
  }

  get sortedOrderRows(): AdminRecord[] {
    return [...this.filteredRows].sort((left, right) => {
      if (this.orderSort === 'totalHigh' || this.orderSort === 'totalLow') {
        const difference = this.orderMoney(left, 'grandTotal') - this.orderMoney(right, 'grandTotal');
        return this.orderSort === 'totalHigh' ? -difference : difference;
      }

      const difference = Date.parse(this.orderDate(right)) - Date.parse(this.orderDate(left));
      return this.orderSort === 'newest' ? difference : -difference;
    });
  }

  setAllOrderStatusSelections(checked: boolean): void {
    this.selectedOrderStatuses.clear();
    if (checked) this.orderStatuses.forEach((status) => this.selectedOrderStatuses.add(status));
    this.applyOrderFilters();
  }

  get allOrderStatusesSelected(): boolean {
    return this.selectedOrderStatuses.size === this.orderStatuses.length;
  }

  get someOrderStatusesSelected(): boolean {
    return this.selectedOrderStatuses.size > 0 && !this.allOrderStatusesSelected;
  }

  setOrderCustomerSelection(customerId: number, checked: boolean): void {
    if (checked) this.selectedOrderCustomerIds.add(customerId);
    else this.selectedOrderCustomerIds.delete(customerId);
    this.applyOrderFilters();
  }

  setAllOrderCustomerSelections(checked: boolean): void {
    this.selectedOrderCustomerIds.clear();
    if (checked) this.customerRecords.forEach((customer) => this.selectedOrderCustomerIds.add(customer.customerId));
    this.applyOrderFilters();
  }

  isOrderCustomerSelected(customerId: number): boolean {
    return this.selectedOrderCustomerIds.has(customerId);
  }

  get allOrderCustomersSelected(): boolean {
    return this.customerRecords.length > 0 && this.selectedOrderCustomerIds.size === this.customerRecords.length;
  }

  get someOrderCustomersSelected(): boolean {
    return this.selectedOrderCustomerIds.size > 0 && !this.allOrderCustomersSelected;
  }

  onOrderDateChange(): void {
    this.applyOrderFilters();
  }

  searchOrders(): void {
    this.applyOrderFilters();
  }

  resetOrderFilters(): void {
    this.selectedOrderStatuses.clear();
    this.selectedOrderCustomerIds.clear();
    this.orderFromDate = '';
    this.orderTillDate = '';
    this.orderSearchText = '';
    this.orderSearchField = 'orderNumber';
    this.statusFilter = '';
    this.applyOrderFilters();
  }

  setToday(target: 'from' | 'till'): void {
    const today = new Date();
    const value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    if (target === 'from') this.orderFromDate = value;
    else this.orderTillDate = value;
    this.applyOrderFilters();
  }

  private orderFilterParams(): OrderSearchFilters {
    return {
      statuses: [...this.selectedOrderStatuses],
      customerIds: [...this.selectedOrderCustomerIds],
      fromDate: this.orderFromDate,
      tillDate: this.orderTillDate,
      searchField: this.orderSearchField,
      searchQuery: this.orderSearchText.trim(),
    };
  }

  private fetchOrders(): void {
    const requestId = ++this.orderSearchRequestId;
    this.loading = true;
    this.error = '';
    this.orders.getOrders(this.orderFilterParams()).subscribe({
      next: (orders) => {
        if (requestId !== this.orderSearchRequestId) return;
        this.rows = orders.map((order) => this.normalize(order));
        this.filteredRows = this.rows;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        if (requestId !== this.orderSearchRequestId) return;
        this.rows = [];
        this.filteredRows = [];
        this.reportRequestError('Filter orders', error);
        this.error = this.orders.errorMessage || 'Unable to load orders from the backend. Check the connection and try again.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  private applyOrderFilters(): void {
    if (this.kind !== 'orders') return;
    this.fetchOrders();
    this.syncingOrderQueryParams = true;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        status: null,
        search: null,
        statuses: this.selectedOrderStatuses.size ? [...this.selectedOrderStatuses] : null,
        customerIds: this.selectedOrderCustomerIds.size ? [...this.selectedOrderCustomerIds] : null,
        fromDate: this.orderFromDate || null,
        tillDate: this.orderTillDate || null,
        searchField: this.orderSearchText.trim() ? this.orderSearchField : null,
        searchQuery: this.orderSearchText.trim() || null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    }).then(() => {
      this.syncingOrderQueryParams = false;
    });
  }

  customerForOrder(row: AdminRecord): Customer | null {
    const customerId = Number(row['customerId']);
    const found = this.customerRecords.find((customer) => customer.customerId === customerId);
    if (found) return found;
    const nested = row['customer'];
    return nested && typeof nested === 'object' ? nested as Customer : null;
  }

  orderItemsCount(row: AdminRecord): number {
    const items = row['items'];
    if (Array.isArray(items)) return items.length;
    return Number(row['itemCount'] ?? row['itemsCount'] ?? 0);
  }

  orderLineItems(row: AdminRecord): OrderItem[] {
    const items = row['items'];
    return Array.isArray(items) ? items as OrderItem[] : [];
  }

  orderMoney(row: AdminRecord, key: 'subtotal' | 'taxAmount' | 'grandTotal'): number {
    return Number(row[key] ?? 0);
  }

  orderDate(row: AdminRecord): string {
    return String(row['orderDate'] ?? '');
  }

  isOrderSelected(row: AdminRecord): boolean {
    return this.selectedOrderIds.has(this.rowId(row));
  }

  toggleOrderSelection(row: AdminRecord, checked: boolean): void {
    const id = this.rowId(row);
    if (checked) this.selectedOrderIds.add(id);
    else this.selectedOrderIds.delete(id);
  }

  get allVisibleOrdersSelected(): boolean {
    return this.filteredRows.length > 0 && this.filteredRows.every((row) => this.isOrderSelected(row));
  }

  toggleAllOrders(checked: boolean): void {
    this.filteredRows.forEach((row) => {
      if (checked) this.selectedOrderIds.add(this.rowId(row));
      else this.selectedOrderIds.delete(this.rowId(row));
    });
  }

  requestInlineOrderStatus(row: AdminRecord, status: string): void {
    const currentStatus = String(row['orderStatus'] ?? '');
    if (!this.isValidOrderTransition(currentStatus, status)) return;
    this.pendingOrder = row;
    this.pendingOrderStatus = status as OrderStatus;
  }

  confirmInlineOrderStatus(): void {
    if (!this.pendingOrder || !this.pendingOrderStatus || this.orderStatusSaving) return;
    const id = Number(this.pendingOrder['orderId']);
    const status = this.pendingOrderStatus;
    this.orderStatusSaving = true;
    this.error = '';
    this.orders.updateStatus(id, status).subscribe({
      next: (updated) => {
        this.pendingOrder = null;
        this.pendingOrderStatus = null;
        this.orderStatusSaving = false;
        this.notice = `Order ${updated.orderNumber} updated to ${updated.orderStatus.toLowerCase()}.`;
        this.fetchOrders();
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.pendingOrder = null;
        this.pendingOrderStatus = null;
        this.orderStatusSaving = false;
        this.reportRequestError('Update order status', error);
        this.error = this.requestErrorMessage(error, 'Could not update order status. The backend may reject this status transition.');
        this.changeDetector.markForCheck();
      },
    });
  }

  private requestErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.message ?? `${fallback} (HTTP ${error.status}).`;
    }
    return fallback;
  }

  cancelInlineOrderStatus(): void {
    if (!this.orderStatusSaving) {
      this.pendingOrder = null;
      this.pendingOrderStatus = null;
    }
  }

  orderStatusChangeDetails(): string {
    if (this.pendingOrderStatus === 'CONFIRMED') return 'Confirming this order reduces available product stock.';
    if (this.pendingOrderStatus === 'CANCELLED' && this.pendingOrder?.['orderStatus'] === 'CONFIRMED') {
      return 'Cancelling this confirmed order restores its quantities to inventory.';
    }
    if (this.pendingOrderStatus === 'FULFILLED') return 'This marks the confirmed order as fulfilled.';
    return 'This updates the order fulfilment status.';
  }

  orderStatusOptions(row: AdminRecord): OrderStatus[] {
    const current = String(row['orderStatus'] ?? '') as OrderStatus;
    return [current, ...(current === 'PENDING' ? ['CONFIRMED', 'CANCELLED'] as OrderStatus[] : current === 'CONFIRMED' ? ['FULFILLED', 'CANCELLED'] as OrderStatus[] : [])];
  }

  private isValidOrderTransition(current: string, requested: string): boolean {
    if (current === 'PENDING') return requested === 'CONFIRMED' || requested === 'CANCELLED';
    if (current === 'CONFIRMED') return requested === 'FULFILLED' || requested === 'CANCELLED';
    return false;
  }

  openCreate(): void {
    this.selected = null;
    this.modalMode = 'create';
    this.buildForm({});
    this.copyShippingFromBilling = false;
    this.customerCodeDuplicate = false;
    this.resetImagePreview('');
    this.modalOpen = true;
  }

  openEdit(row: AdminRecord): void {
    this.selected = row;
    this.modalMode = 'edit';
    if (this.kind === 'customers') this.selectedCustomerId = Number(row['customerId']);
    this.buildForm(row);
    this.copyShippingFromBilling = this.kind === 'customers' && this.sameCustomerAddress(row);
    this.customerCodeDuplicate = false;
    this.resetImagePreview(String(row['imageUrl'] ?? ''));
    this.modalOpen = true;
  }

  openView(row: AdminRecord): void {
    this.selected = row;
    this.modalMode = 'view';
    this.modalOpen = true;
  }

  openDelete(row: AdminRecord): void {
    if (this.kind === 'customers' && this.customerHasOrders(Number(row['customerId']))) {
      this.error = this.customerDeleteMessage(Number(row['customerId']));
      return;
    }
    this.deleteError = '';
    this.selected = row;
    this.modalMode = 'delete';
    this.modalOpen = true;
    if (this.kind === 'products') {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { delete: Number(row[this.config.idKey]) },
        queryParamsHandling: 'merge',
      });
    }
  }

  openProductActivation(row: AdminRecord): void {
    this.selected = row;
    this.modalMode = row['active'] === true ? 'deactivate' : 'activate';
    this.modalOpen = true;
  }

  closeModal(): void {
    if (this.kind === 'products' && this.modalMode === 'delete') {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { delete: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
    this.modalOpen = false;
    this.selected = null;
    this.deleteError = '';
    this.copyShippingFromBilling = false;
    this.customerCodeDuplicate = false;
    this.imageFile = null;
    this.resetImagePreview('');
  }

  save(): void {
    this.customerCodeDuplicate = false;
    if (this.kind === 'customers') {
      const customerCode = String(this.form.controls['customerCode']?.value ?? '').trim().toLowerCase();
      this.customerCodeDuplicate = this.customerRecords.some((customer) =>
        customer.customerCode.trim().toLowerCase() === customerCode
        && customer.customerId !== Number(this.selected?.['customerId']),
      );
      if (this.customerCodeDuplicate) {
        this.form.controls['customerCode']?.markAsTouched();
        return;
      }
    }
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const payload = { ...this.form.getRawValue() } as AdminRecord;
    if (this.kind === 'customers' && this.copyShippingFromBilling) {
      payload['shippingAddress'] = payload['billingAddress'];
    }
    const id = this.selected ? Number(this.selected[this.config.idKey]) : undefined;
    const request = this.kind === 'products' && this.imageFile
      ? this.products.uploadImage(this.imageFile).pipe(
        switchMap((uploaded) => this.persistProduct({ ...payload, imageUrl: uploaded.imageUrl }, id)),
      )
      : id === undefined ? this.create(payload) : this.update(id, payload);
    request.subscribe({
      next: (saved) => {
        this.saving = false;
        if (this.kind === 'customers') this.selectedCustomerId = Number(saved['customerId'] ?? id);
        this.closeModal();
        this.notice = `${this.config.singular} ${id === undefined ? 'created' : 'updated'} successfully.`;
        this.load();
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.saving = false;
        this.error = `Could not save this ${this.config.singular}. Check for duplicate values or invalid references.`;
        this.changeDetector.markForCheck();
      },
    });
  }

  onImageUrlChange(value: string): void {
    this.imageFile = null;
    this.resetImagePreview(value);
  }

  onImageFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      this.error = 'Choose a JPEG, PNG, GIF, or WebP image no larger than 5 MB.';
      input.value = '';
      return;
    }
    this.error = '';
    this.imageFile = file;
    this.resetImagePreview(URL.createObjectURL(file));
  }

  removeImage(): void {
    this.imageFile = null;
    this.form.controls['imageUrl']?.setValue('');
    this.resetImagePreview('');
  }

  useSampleStudioPhoto(): void {
    const categoryId = Number(this.form.controls['categoryId']?.value);
    const categoryName = this.availableCategories.find((category) => category.categoryId === categoryId)?.categoryName;
    const productName = String(this.form.controls['productName']?.value ?? '');
    const sku = String(this.form.controls['sku']?.value ?? '');
    const imageUrl = resolveSampleStudioPhoto(productName, categoryName, sku);
    this.imageFile = null;
    this.resetImagePreview(imageUrl);
  }

  deleteSelected(): void {
    if (!this.selected || this.saving) return;
    if (this.kind === 'customers' && this.customerHasOrders(Number(this.selected['customerId']))) {
      this.error = this.customerDeleteMessage(Number(this.selected['customerId']));
      this.closeModal();
      return;
    }
    this.saving = true;
    this.remove(Number(this.selected[this.config.idKey])).subscribe({
      next: () => {
        this.saving = false;
        this.closeModal();
        this.notice = `${this.config.singular} deleted successfully.`;
        this.load();
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.saving = false;
        this.reportRequestError(`Delete ${this.config.singular}`, error);
        const backendMessage = this.requestErrorMessage(
          error,
          `Could not delete this ${this.config.singular}. It may be referenced by existing records.`,
        );
        const genericConflict = error instanceof HttpErrorResponse
          && error.status === 409
          && backendMessage === 'The operation conflicts with a unique value or related record';
        this.deleteError = this.kind === 'products' && genericConflict
          ? 'This product is referenced by an order. Cancel pending orders or complete confirmed orders first, then try deleting it again.'
          : backendMessage;
        this.changeDetector.markForCheck();
      },
    });
  }

  updateProductActivation(): void {
    if (!this.selected || this.saving || this.kind !== 'products') return;
    const wasActive = this.selected['active'] === true;
    const productId = Number(this.selected['productId']);
    const payload: Partial<Product> = {
      sku: String(this.selected['sku'] ?? ''),
      productName: String(this.selected['productName'] ?? ''),
      categoryId: Number(this.selected['categoryId']),
      unitPrice: Number(this.selected['unitPrice']),
      stockQuantity: Number(this.selected['stockQuantity']),
      description: String(this.selected['description'] ?? ''),
      imageUrl: (this.selected['imageUrl'] as string | null | undefined) ?? null,
      active: !wasActive,
    };
    this.saving = true;
    this.products.update(productId, payload).subscribe({
      next: () => {
        this.saving = false;
        this.closeModal();
        this.notice = `Product ${wasActive ? 'deactivated' : 'activated'} successfully.`;
        this.load();
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.saving = false;
        this.error = `Could not ${wasActive ? 'deactivate' : 'activate'} this product. Check the backend response and try again.`;
        this.changeDetector.markForCheck();
      },
    });
  }

  openOrder(row: AdminRecord): void {
    if (this.kind === 'orders') void this.router.navigate(['/orders', Number(row['orderId'])]);
  }

  stopRowClick(event: Event): void {
    event.stopPropagation();
  }

  fieldError(field: FormField): string {
    const control = this.form.controls[field.key];
    if (field.key === 'customerCode' && this.customerCodeDuplicate) return 'This customer code is already in use.';
    if (!control.touched) return '';
    if (control.hasError('required')) return `${field.label} is required.`;
    if (control.hasError('email')) return 'Enter a valid email address.';
    if (control.hasError('pattern')) return 'Enter a valid phone number.';
    if (control.hasError('min')) return `Value must be at least ${field.min}.`;
    if (control.hasError('minlength')) return `Enter at least ${field.minLength} characters.`;
    if (control.hasError('maxlength')) return `Maximum length is ${field.maxLength} characters.`;
    return '';
  }

  get titleForModal(): string {
    return this.modalMode === 'create' ? `Add ${this.config.singular}`
      : this.modalMode === 'edit' ? `Edit ${this.config.singular}`
      : this.modalMode === 'delete' ? `Delete ${this.config.singular}`
      : this.modalMode === 'deactivate' ? 'Deactivate product'
      : this.modalMode === 'activate' ? 'Activate product'
      : `${this.config.singular} details`;
  }

  get orderCreateUrl(): string {
    return '/orders/new';
  }

  displayValue(row: AdminRecord, key: string): string {
    const value = row[key];
    if (key === 'productSummary') return String(row['productName'] ?? '—');
    if (key === 'categoryName' && value === undefined && row['category'] && typeof row['category'] === 'object') {
      return String((row['category'] as Record<string, unknown>)['categoryName'] ?? '—');
    }
    if (key === 'customerName' && value === undefined && row['customer'] && typeof row['customer'] === 'object') {
      return String((row['customer'] as Record<string, unknown>)['fullName'] ?? '—');
    }
    if (key === 'orderDate' && value) return new Date(String(value)).toLocaleDateString();
    if (key === 'unitPrice' || key === 'grandTotal') return Number(value ?? 0).toLocaleString(undefined, { style: 'currency', currency: 'INR' });
    if (key === 'active') return value ? 'Active' : 'Inactive';
    if (key === 'orderStatus') return String(value ?? '').toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());
    return value === null || value === undefined || value === '' ? '—' : String(value);
  }

  badgeStatus(row: AdminRecord, key: string): string {
    return key === 'orderStatus'
      ? String(row['orderStatus'] ?? '')
      : row['active'] === true ? 'ACTIVE' : 'INACTIVE';
  }

  stockStatus(row: AdminRecord): { key: string; label: string } {
    const stock = Number(row['stockQuantity'] ?? 0);
    if (stock <= 0) return { key: 'OUT_OF_STOCK', label: 'Out of Stock' };
    if (stock <= 20) return { key: 'LOW_STOCK', label: 'Low Stock' };
    return { key: 'IN_STOCK', label: 'In Stock' };
  }

  rowId(row: AdminRecord): number {
    return Number(row[this.config.idKey]);
  }

  unitPrice(row: AdminRecord): number {
    return Number(row['unitPrice'] ?? 0);
  }

  productImageUrl(row: AdminRecord): string | null {
    const value = row['imageUrl'];
    const imageUrl = typeof value === 'string' ? value.trim() : '';
    if (imageUrl.startsWith('https://images.unsplash.com/') || imageUrl.startsWith('/images/')) return imageUrl;
    return resolveUnsplashProductImage(
      String(row['productName'] ?? ''),
      String(row['categoryName'] ?? ''),
    );
  }

  imageFieldValue(key: string): string {
    return String(this.form.controls[key]?.value ?? '');
  }

  private buildForm(row: AdminRecord): void {
    Object.keys(this.form.controls).forEach((key) => this.form.removeControl(key));
    for (const field of this.config.fields) {
      const value = row[field.key] ?? (field.kind === 'checkbox' ? true : field.kind === 'status' ? 'PENDING' : null);
      const validators = [];
      if (field.required) validators.push(Validators.required);
      if (field.kind === 'email') validators.push(Validators.email);
      if (field.key === 'phone') validators.push(Validators.pattern(/^[+()\d .-]{7,30}$/));
      if (field.min !== undefined) validators.push(Validators.min(field.min));
      if (field.minLength !== undefined) validators.push(Validators.minLength(field.minLength));
      if (field.maxLength !== undefined) validators.push(Validators.maxLength(field.maxLength));
      this.form.addControl(field.key, new FormControl<string | number | boolean | null>(value as string | number | boolean | null, validators));
    }
  }

  private resetImagePreview(value: string): void {
    if (this.previewObjectUrl) URL.revokeObjectURL(this.previewObjectUrl);
    this.previewObjectUrl = value.startsWith('blob:') ? value : '';
    this.previewImageUrl = value;
    if (this.form.controls['imageUrl'] && !value.startsWith('blob:')) {
      this.form.controls['imageUrl'].setValue(value);
    }
  }

  private persistProduct(payload: AdminRecord, id: number | undefined): Observable<AdminRecord> {
    return id === undefined
      ? this.products.create(payload as Partial<Product>)
      : this.products.update(id, payload as Partial<Product>);
  }

  private list(): Observable<AdminRecord[]> {
    switch (this.kind) {
      case 'categories': return this.categories.getAll();
      case 'products': return this.products.getAll();
      case 'customers': return this.customers.getAll();
      case 'orders': return this.orders.getAll();
    }
  }

  private create(payload: AdminRecord): Observable<AdminRecord> {
    switch (this.kind) {
      case 'categories': return this.categories.create(payload as Partial<Category>);
      case 'products': return this.products.create(payload as Partial<Product>);
      case 'customers': return this.customers.create(payload as Partial<Customer>);
      case 'orders': return this.orders.create(payload as Partial<SalesOrder>);
    }
  }

  private update(id: number, payload: AdminRecord): Observable<AdminRecord> {
    switch (this.kind) {
      case 'categories': return this.categories.update(id, payload as Partial<Category>);
      case 'products': return this.products.update(id, payload as Partial<Product>);
      case 'customers': return this.customers.update(id, payload as Partial<Customer>);
      case 'orders': {
        const orderStatus = payload['orderStatus'] as OrderStatus;
        return this.orders.updateStatus(id, orderStatus);
      }
    }
  }

  private remove(id: number): Observable<void> {
    switch (this.kind) {
      case 'categories': return this.categories.delete(id);
      case 'products': return this.products.delete(id);
      case 'customers': return this.customers.delete(id);
      case 'orders': return this.orders.delete(id);
    }
  }

  private normalize(row: AdminRecord): AdminRecord {
    const normalized = { ...row };
    if (this.kind === 'products' && normalized['categoryName'] === undefined && normalized['category'] && typeof normalized['category'] === 'object') {
      normalized['categoryName'] = (normalized['category'] as Record<string, unknown>)['categoryName'];
    }
    if (this.kind === 'products' && normalized['categoryName'] === undefined) {
      normalized['categoryName'] = this.availableCategories.find((category) => category.categoryId === Number(normalized['categoryId']))?.categoryName;
    }
    if (this.kind === 'orders' && normalized['customerName'] === undefined && normalized['customer'] && typeof normalized['customer'] === 'object') {
      normalized['customerName'] = (normalized['customer'] as Record<string, unknown>)['fullName'];
    }
    return normalized;
  }

  private openRequestedCreate(): void {
    if (!this.createOnLoadRequested || this.kind !== 'products' || this.loading || this.error) return;
    this.createOnLoadRequested = false;
    this.openCreate();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { create: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private openRequestedEdit(): void {
    if (this.editOnLoadRequested === null || this.kind !== 'products' || this.loading || this.error) return;
    const row = this.rows.find((item) => Number(item[this.config.idKey]) === this.editOnLoadRequested);
    if (!row) return;
    this.editOnLoadRequested = null;
    this.openEdit(row);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { edit: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private openRequestedDelete(): void {
    if (this.deleteOnLoadRequested === null || this.kind !== 'products' || this.loading || this.error) return;
    const row = this.rows.find((item) => Number(item[this.config.idKey]) === this.deleteOnLoadRequested);
    if (!row) return;
    this.deleteOnLoadRequested = null;
    this.openDelete(row);
  }
}

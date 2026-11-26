import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Customer } from '../../models/customer.model';
import { Product } from '../../models/product.model';
import { CustomerService } from '../../services/customer.service';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';

interface OrderLine {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-create-order',
  standalone: false,
  templateUrl: './create-order.component.html',
  styleUrl: './create-order.component.css',
})
export class CreateOrderComponent implements OnInit {
  readonly form = new FormGroup({
    customerId: new FormControl<number | null>(null, Validators.required),
    productId: new FormControl<number | null>(null, Validators.required),
    quantity: new FormControl<number | null>(1, [Validators.required, Validators.min(1)]),
  });
  customers: Customer[] = [];
  products: Product[] = [];
  lines: OrderLine[] = [];
  taxRate = 0;
  loading = true;
  dataLoaded = false;
  submitting = false;
  error = '';
  productPickerOpen = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly customerService: CustomerService,
    private readonly productService: ProductService,
    private readonly orders: OrderService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.form.controls.productId.valueChanges.subscribe(() => {
      this.form.controls.quantity.setValue(1, { emitEvent: false });
      this.updateQuantityValidators();
    });
    forkJoin({
      customers: this.customerService.getAll(),
      products: this.productService.getAll(),
      taxRate: this.orders.getTaxRate(),
    }).subscribe({
      next: (data) => {
        this.customers = data.customers;
        this.products = data.products.filter((product) => product.active);
        this.taxRate = data.taxRate;
        const requestedCustomerId = Number(this.route.snapshot.queryParamMap.get('customerId'));
        if (Number.isInteger(requestedCustomerId) && requestedCustomerId > 0
          && this.customers.some((customer) => customer.customerId === requestedCustomerId)) {
          this.form.controls.customerId.setValue(requestedCustomerId);
        }
        this.loading = false;
        this.dataLoaded = true;
        this.updateQuantityValidators();
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'Could not load customers, products, and tax settings. Make sure the backend APIs are available.';
        this.loading = false;
        this.dataLoaded = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  get subtotal(): number {
    return this.subtotalCents / 100;
  }

  get tax(): number {
    return Math.round(this.subtotalCents * this.taxRate) / 100;
  }

  get grandTotal(): number {
    return this.subtotal + this.tax;
  }

  get itemCount(): number {
    return this.lines.reduce((sum, line) => sum + line.quantity, 0);
  }

  get selectedProduct(): Product | undefined {
    const productId = this.form.controls.productId.value;
    return this.products.find((product) => product.productId === productId);
  }

  get selectedProductRemainingStock(): number {
    const product = this.selectedProduct;
    return product ? this.remainingStock(product.productId) : 0;
  }

  isProductUnavailable(product: Product): boolean {
    return product.stockQuantity <= 0 || this.remainingStock(product.productId) <= 0;
  }

  selectProduct(product: Product): void {
    if (this.isProductUnavailable(product)) return;
    this.form.controls.productId.setValue(product.productId);
    this.productPickerOpen = false;
  }

  remainingStock(productId: number): number {
    const product = this.products.find((candidate) => candidate.productId === productId);
    const orderedQuantity = this.lines.find((line) => line.product.productId === productId)?.quantity ?? 0;
    return Math.max(0, (product?.stockQuantity ?? 0) - orderedQuantity);
  }

  addProduct(): void {
    const productId = this.form.controls.productId.value;
    const quantity = this.form.controls.quantity.value;
    if (!productId || !quantity || !Number.isInteger(quantity) || quantity < 1) {
      this.form.controls.productId.markAsTouched();
      this.form.controls.quantity.markAsTouched();
      if (quantity && !Number.isInteger(quantity)) this.error = 'Quantity must be a whole number.';
      return;
    }
    const product = this.products.find((candidate) => candidate.productId === productId);
    if (!product) {
      this.error = 'Choose a valid active product.';
      return;
    }
    const availableQuantity = this.remainingStock(productId);
    if (quantity > availableQuantity) {
      this.error = `Only ${availableQuantity} additional units of ${product.productName} are available for this order.`;
      return;
    }
    const existing = this.lines.find((line) => line.product.productId === productId);
    if (existing) existing.quantity += quantity;
    else this.lines = [...this.lines, { product, quantity }];
    this.error = '';
    this.form.controls.productId.reset(null);
    this.form.controls.quantity.setValue(1);
  }

  updateLineQuantity(line: OrderLine, value: number | null): void {
    if (value === null || !Number.isFinite(value)) return;
    const quantity = Math.floor(value);
    if (quantity < 1) return;
    line.quantity = Math.min(quantity, line.product.stockQuantity);
    this.changeDetector.markForCheck();
  }

  removeLine(productId: number): void {
    this.lines = this.lines.filter((line) => line.product.productId !== productId);
    this.updateQuantityValidators();
  }

  submitOrder(): void {
    if (!this.form.controls.customerId.value || this.lines.length === 0 || this.submitting) {
      this.form.controls.customerId.markAsTouched();
      if (this.lines.length === 0) this.error = 'Add at least one product to the order.';
      return;
    }
    this.submitting = true;
    this.error = '';
    this.orders.createOrder({
      customerId: this.form.controls.customerId.value,
      items: this.lines.map((line) => ({ productId: line.product.productId, quantity: line.quantity })),
    }).subscribe({
      next: (order) => {
        this.submitting = false;
        void this.router.navigate(['/orders', order.orderId]);
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.submitting = false;
        this.error = 'The order could not be created. Check stock availability and the backend response, then try again.';
        this.changeDetector.markForCheck();
      },
    });
  }

  private get subtotalCents(): number {
    return this.lines.reduce(
      (sum, line) => sum + Math.round(Number(line.product.unitPrice) * 100) * line.quantity,
      0,
    );
  }

  private updateQuantityValidators(): void {
    const quantityControl = this.form.controls.quantity;
    const product = this.selectedProduct;
    const maxQuantity = product ? this.remainingStock(product.productId) : 0;
    quantityControl.setValidators([
      Validators.required,
      Validators.min(1),
      Validators.max(maxQuantity),
    ]);
    if (!product || maxQuantity < 1) {
      quantityControl.disable({ emitEvent: false });
    } else {
      quantityControl.enable({ emitEvent: false });
      if ((quantityControl.value ?? 1) > maxQuantity) {
        quantityControl.setValue(maxQuantity, { emitEvent: false });
      }
    }
    quantityControl.updateValueAndValidity({ emitEvent: false });
  }
}

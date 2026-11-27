import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { OrderItem, OrderStatus, SalesOrder } from '../../models/order.model';
import { Customer } from '../../models/customer.model';
import { OrderService } from '../../services/order.service';
import { OrderItemService } from '../../services/order-item.service';
import { CustomerService } from '../../services/customer.service';

@Component({
  selector: 'app-order-details',
  standalone: false,
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.css',
})
export class OrderDetailsComponent implements OnInit {
  order: SalesOrder | null = null;
  customer: Customer | null = null;
  items: OrderItem[] = [];
  loading = true;
  saving = false;
  error = '';
  notice = '';
  pendingStatusChange: OrderStatus | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly orders: OrderService,
    private readonly orderItems: OrderItemService,
    private readonly customers: CustomerService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id < 1) {
      this.error = 'Invalid order identifier.';
      this.loading = false;
      return;
    }
    this.orders.getById(id).pipe(
      switchMap((order) => forkJoin({
        order: of(order),
        items: this.orderItems.getAll(),
        customer: this.customers.getById(order.customerId),
      })),
    ).subscribe({
      next: (result) => {
        this.order = result.order;
        this.customer = result.customer;
        this.items = result.order.items ?? result.items.filter((item) =>
          item.orderId === id || (item as OrderItem & { salesOrder?: { orderId: number } }).salesOrder?.orderId === id,
        );
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'Unable to load this order. Check that the backend order endpoint is available.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  requestStatusChange(status: OrderStatus): void {
    if (!this.order || this.saving || !this.availableTransitions().includes(status)) return;
    this.pendingStatusChange = status;
  }

  updateStatus(): void {
    if (!this.order || !this.pendingStatusChange || this.saving) return;
    const requestedStatus = this.pendingStatusChange;
    this.saving = true;
    this.error = '';
    this.notice = '';
    this.orders.updateStatus(this.order.orderId, requestedStatus).subscribe({
      next: (updated) => {
        this.order = { ...this.order!, ...updated };
        this.pendingStatusChange = null;
        this.saving = false;
        this.notice = `Order status updated to ${updated.orderStatus.toLowerCase()}.`;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.pendingStatusChange = null;
        this.saving = false;
        if (error instanceof HttpErrorResponse) {
          console.error(`Order status update failed (HTTP ${error.status}): ${error.error?.message ?? error.message}`, error);
          this.error = error.error?.message ?? `Could not update order status (HTTP ${error.status}). Check the current status and available stock.`;
        } else {
          console.error('Order status update failed:', error);
          this.error = 'Could not update order status. Check the backend connection and try again.';
        }
        this.changeDetector.markForCheck();
      },
    });
  }

  cancelStatusChange(): void {
    if (!this.saving) this.pendingStatusChange = null;
  }

  availableTransitions(): OrderStatus[] {
    switch (this.order?.orderStatus) {
      case 'PENDING': return ['CONFIRMED', 'CANCELLED'];
      case 'CONFIRMED': return ['FULFILLED', 'CANCELLED'];
      default: return [];
    }
  }

  get statusChangeDetails(): string {
    if (this.pendingStatusChange === 'CONFIRMED') return 'Confirming this order deducts the ordered quantities from available inventory.';
    if (this.pendingStatusChange === 'CANCELLED' && this.order?.orderStatus === 'CONFIRMED') {
      return 'Cancelling a confirmed order restores its quantities to inventory.';
    }
    if (this.pendingStatusChange === 'FULFILLED') return 'This marks the confirmed order as fulfilled.';
    return '';
  }

  customerName(): string {
    if (!this.order) return '—';
    return this.customer?.fullName ?? this.order.customer?.fullName ?? `Customer #${this.order.customerId}`;
  }

  get itemCount(): number {
    return this.items.reduce((total, item) => total + item.quantity, 0);
  }

  hasReached(status: OrderStatus): boolean {
    if (!this.order) return false;
    if (status === 'PENDING') return true;
    if (this.order.orderStatus === 'CANCELLED') return status === 'CANCELLED';
    const sequence: OrderStatus[] = ['PENDING', 'CONFIRMED', 'FULFILLED'];
    return sequence.indexOf(status) >= 0 && sequence.indexOf(this.order.orderStatus) >= sequence.indexOf(status);
  }

  isCurrentMilestone(status: OrderStatus): boolean {
    return this.order?.orderStatus === status;
  }

  printInvoice(): void {
    window.print();
  }

  productName(item: OrderItem): string {
    return item.productName ?? item.sku ?? `Product #${item.productId}`;
  }

  statusLabel(status: string): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
  }
}

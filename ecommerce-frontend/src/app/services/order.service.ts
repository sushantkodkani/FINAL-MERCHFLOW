import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, finalize, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateOrderPayload, OrderStatus, SalesOrder } from '../models/order.model';
import { ApiResourceService } from './api-resource.service';

export interface OrderSearchFilters {
  statuses?: string[];
  customerIds?: number[];
  fromDate?: string;
  tillDate?: string;
  searchField?: 'orderNumber' | 'customerCode' | 'customerName';
  searchQuery?: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService extends ApiResourceService<SalesOrder> {
  isLoading = false;
  errorMessage = '';
  private readonly statusChanged = new Subject<SalesOrder>();
  readonly statusChanged$ = this.statusChanged.asObservable();

  constructor(http: HttpClient) {
    super(http, 'orders');
  }

  getOrders(filters: OrderSearchFilters = {}): Observable<SalesOrder[]> {
    let params = new HttpParams();
    for (const status of filters.statuses ?? []) {
      if (status.trim()) params = params.append('statuses', status.trim());
    }
    for (const customerId of filters.customerIds ?? []) {
      if (Number.isInteger(customerId) && customerId > 0) {
        params = params.append('customerIds', customerId.toString());
      }
    }
    const fromDate = filters.fromDate?.trim();
    const tillDate = filters.tillDate?.trim();
    const searchQuery = filters.searchQuery?.trim();
    if (fromDate) params = params.set('fromDate', fromDate);
    if (tillDate) params = params.set('tillDate', tillDate);
    if (searchQuery) {
      params = params
        .set('searchField', filters.searchField ?? 'orderNumber')
        .set('searchQuery', searchQuery);
    }

    this.isLoading = true;
    this.errorMessage = '';
    return this.http.get<SalesOrder[]>(`${environment.apiBaseUrl}/orders`, { params }).pipe(
      tap({
        error: () => {
          this.errorMessage = 'Unable to load orders from the backend. Check the connection and try again.';
        },
      }),
      finalize(() => {
        this.isLoading = false;
      }),
    );
  }

  getOrderCount(): Observable<number> {
    return this.http.get<number>(`${environment.apiBaseUrl}/orders/count`);
  }

  updateStatus(orderId: number, orderStatus: OrderStatus): Observable<SalesOrder> {
    return this.http.put<SalesOrder>(`${environment.apiBaseUrl}/orders/${orderId}`, { orderStatus }).pipe(
      tap((updatedOrder) => this.statusChanged.next(updatedOrder)),
    );
  }

  createOrder(payload: CreateOrderPayload): Observable<SalesOrder> {
    return this.http.post<SalesOrder>(`${environment.apiBaseUrl}/orders`, payload);
  }

  getTaxRate(): Observable<number> {
    return this.http.get<number>(`${environment.apiBaseUrl}/orders/tax-rate`);
  }
}

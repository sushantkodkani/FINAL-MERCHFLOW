import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateOrderPayload, SalesOrder } from '../models/order.model';
import { ApiResourceService } from './api-resource.service';

@Injectable({ providedIn: 'root' })
export class OrderService extends ApiResourceService<SalesOrder> {
  constructor(http: HttpClient) {
    super(http, 'orders');
  }

  createOrder(payload: CreateOrderPayload): Observable<SalesOrder> {
    return this.http.post<SalesOrder>(`${environment.apiBaseUrl}/orders`, payload);
  }

  getTaxRate(): Observable<number> {
    return this.http.get<number>(`${environment.apiBaseUrl}/orders/tax-rate`);
  }
}

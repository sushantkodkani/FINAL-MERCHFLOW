import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { OrderItem } from '../models/order.model';
import { ApiResourceService } from './api-resource.service';

@Injectable({ providedIn: 'root' })
export class OrderItemService extends ApiResourceService<OrderItem> {
  constructor(http: HttpClient) {
    super(http, 'order-items');
  }
}

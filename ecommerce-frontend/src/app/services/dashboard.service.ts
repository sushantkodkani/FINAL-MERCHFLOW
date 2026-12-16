import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { forkJoin, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DashboardAnalyticsResponse } from '../models/dashboard-analytics.model';
import { CategoryService } from './category.service';
import { CustomerService } from './customer.service';
import { OrderService } from './order.service';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(
    private readonly http: HttpClient,
    private readonly categories: CategoryService,
    private readonly products: ProductService,
    private readonly customers: CustomerService,
    private readonly orders: OrderService,
  ) {}

  loadSummary() {
    return forkJoin({
      categories: this.categories.getAll(),
      products: this.products.getAll(),
      customers: this.customers.getAll(),
      orders: this.orders.getAll(),
    });
  }

  getDashboardAnalytics(months: 6 | 12): Observable<DashboardAnalyticsResponse> {
    const params = new HttpParams().set('months', months);
    return this.http.get<DashboardAnalyticsResponse>(
      `${environment.apiBaseUrl}/analytics/dashboard`,
      { params },
    );
  }
}

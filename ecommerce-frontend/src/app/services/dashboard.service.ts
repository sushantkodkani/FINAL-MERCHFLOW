import { Injectable } from '@angular/core';
import { forkJoin } from 'rxjs';
import { CategoryService } from './category.service';
import { CustomerService } from './customer.service';
import { OrderService } from './order.service';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(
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
}

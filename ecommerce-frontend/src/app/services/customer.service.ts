import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Customer } from '../models/customer.model';
import { ApiResourceService } from './api-resource.service';

@Injectable({ providedIn: 'root' })
export class CustomerService extends ApiResourceService<Customer> {
  constructor(http: HttpClient) {
    super(http, 'customers');
  }

  getCustomers(): Observable<Customer[]> {
    return this.getAll();
  }
}

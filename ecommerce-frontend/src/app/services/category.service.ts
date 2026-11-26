import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Category } from '../models/category.model';
import { ApiResourceService } from './api-resource.service';

@Injectable({ providedIn: 'root' })
export class CategoryService extends ApiResourceService<Category> {
  constructor(http: HttpClient) {
    super(http, 'categories');
  }
}

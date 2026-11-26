import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Product } from '../models/product.model';
import { ApiResourceService } from './api-resource.service';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ImageUploadResponse {
  imageUrl: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService extends ApiResourceService<Product> {
  constructor(http: HttpClient) {
    super(http, 'products');
    this.httpClient = http;
  }

  private readonly httpClient: HttpClient;

  uploadImage(image: File): Observable<ImageUploadResponse> {
    const body = new FormData();
    body.append('image', image);
    return this.httpClient.post<ImageUploadResponse>(`${environment.apiBaseUrl}/products/images`, body);
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SystemHealth {
  application: string;
  database: string;
}

@Injectable({ providedIn: 'root' })
export class SystemHealthService {
  constructor(private readonly http: HttpClient) {}

  getHealth(): Observable<SystemHealth> {
    return this.http.get<SystemHealth>(`${environment.apiBaseUrl}/health`);
  }
}

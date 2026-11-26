import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export abstract class ApiResourceService<T> {
  protected constructor(
    protected readonly http: HttpClient,
    private readonly resource: string,
  ) {}

  getAll(): Observable<T[]> {
    return this.http.get<T[]>(`${environment.apiBaseUrl}/${this.resource}`);
  }

  getById(id: number): Observable<T> {
    return this.http.get<T>(`${environment.apiBaseUrl}/${this.resource}/${id}`);
  }

  create(payload: Partial<T>): Observable<T> {
    return this.http.post<T>(`${environment.apiBaseUrl}/${this.resource}`, payload);
  }

  update(id: number, payload: Partial<T>): Observable<T> {
    return this.http.put<T>(`${environment.apiBaseUrl}/${this.resource}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiBaseUrl}/${this.resource}/${id}`);
  }
}

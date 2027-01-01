import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, ApiResponseProduct } from '../models/api-response';
import { Iproduct } from '../models/iproduct';

export interface ProductQuery {
  search?: string;
  category?: string;
  sort?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  readonly apiLink = `${environment.api_link}/products`;

  getProducts(page = 1, limit = 12, query: ProductQuery = {}): Observable<ApiResponseProduct> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (query.search?.trim()) params = params.set('search', query.search.trim());
    if (query.category) params = params.set('category', query.category);
    if (query.sort) params = params.set('sort', query.sort);
    return this.http.get<ApiResponseProduct>(this.apiLink, { params });
  }

  getProduct(id: string): Observable<ApiResponse<Iproduct>> {
    return this.http.get<ApiResponse<Iproduct>>(`${this.apiLink}/${encodeURIComponent(id)}`);
  }

  createProduct(data: FormData): Observable<ApiResponse<Iproduct>> {
    return this.http.post<ApiResponse<Iproduct>>(this.apiLink, data);
  }

  updateProduct(id: string, data: FormData): Observable<ApiResponse<Iproduct>> {
    return this.http.patch<ApiResponse<Iproduct>>(`${this.apiLink}/${encodeURIComponent(id)}`, data);
  }

  deleteProduct(id: string): Observable<ApiResponse<Iproduct>> {
    return this.http.delete<ApiResponse<Iproduct>>(`${this.apiLink}/${encodeURIComponent(id)}`);
  }
}

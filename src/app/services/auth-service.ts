import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  image?: { url?: string; public_id?: string };
  isConfirmed?: boolean;
}

interface UserResponse {
  status: string;
  message?: string;
  token?: string;
  data?: { user: UserProfile };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiLink = environment.api_link;
  private readonly tokenKey = 'mystore_access_token';
  readonly token = signal(this.readToken());
  readonly currentUser = signal<UserProfile | null>(null);
  readonly isAuthenticated = computed(() => !!this.token());

  login(email: string, password: string): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiLink}/auth/login`, { email, password }).pipe(
      tap((response) => {
        if (response.token) {
          localStorage.setItem(this.tokenKey, response.token);
          this.token.set(response.token);
          this.currentUser.set(response.data?.user ?? null);
        }
      }),
    );
  }

  register(name: string, email: string, password: string): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiLink}/auth/register`, { name, email, password });
  }

  verifyEmail(email: string, otp: string): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiLink}/auth/verify-otp`, { email, otp });
  }

  requestPasswordReset(email: string): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiLink}/auth/forgot-password`, { email });
  }

  resetPassword(email: string, otp: string, newPassword: string): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiLink}/auth/reset-password`, { email, otp, newPassword });
  }

  getProfile(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.apiLink}/users/me`, { headers: this.authHeaders() }).pipe(
      tap((response) => this.currentUser.set(response.data?.user ?? null)),
    );
  }

  updateProfile(name: string, email: string): Observable<UserResponse> {
    return this.http.patch<UserResponse>(`${this.apiLink}/users/me`, { name, email }, { headers: this.authHeaders() }).pipe(
      tap((response) => this.currentUser.set(response.data?.user ?? null)),
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.token.set(null);
    this.currentUser.set(null);
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.token() ?? ''}` });
  }

  private readToken(): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(this.tokenKey);
  }
}

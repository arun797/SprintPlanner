import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar_color?: string | null;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user: AuthUser;
  token: string;
}

export interface SignupResponse {
  success: boolean;
  message: string;
  user: AuthUser;
}

interface BackendLoginResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    token: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/auth';

  private tokenKey = 'token';

  // Register new user
  signup(data: {
    name: string;
    email: string;
    password: string;
  }): Observable<SignupResponse> {

    return this.http.post<any>(
      `${this.apiUrl}/signup`,
      data
    ).pipe(
      map(response => ({
        success: response.success,
        message: response.message,
        user: response.data?.user
          ?? response.data
          ?? response.user
      }))
    );
  }

  // Login user
  login(data: {
    email: string;
    password: string;
  }): Observable<LoginResponse> {

    return this.http.post<BackendLoginResponse>(
      `${this.apiUrl}/login`,
      data
    ).pipe(

      map(response => ({
        success: response.success,
        message: response.message,
        user: response.data.user,
        token: response.data.token
      })),

      tap(response => {
        localStorage.setItem(
          this.tokenKey,
          response.token
        );
      })
    );
  }

  // Get current logged-in user
  getCurrentUser(): Observable<AuthUser> {

    return this.http.get<{
      success: boolean;
      data: AuthUser;
    }>(
      `${this.apiUrl}/me`
    ).pipe(
      map(response => response.data)
    );
  }

  // Get JWT token
  getToken(): string | null {

    return localStorage.getItem(this.tokenKey);
  }

  // Check authentication
  isLoggedIn(): boolean {

    const token = this.getToken();

    return !!token &&
      token !== 'undefined' &&
      token !== 'null';
  }

  // Logout
  logout(): void {

    localStorage.removeItem(this.tokenKey);
  }
}
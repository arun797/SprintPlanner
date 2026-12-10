
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api/auth';

  signup(data: {
    name: string;
    email: string;
    password: string;
  }) {
    return this.http.post<any>(
      `${this.apiUrl}/signup`,
      data
    );
  }

  login(data: {
    email: string;
    password: string;
  }) {
    return this.http.post<any>(
      `${this.apiUrl}/login`,
      data
    );
  }
}

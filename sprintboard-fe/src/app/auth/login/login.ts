import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private http = inject(HttpClient);
  private router = inject(Router);

  email = '';
  password = '';

  errorMessage = '';

  onLogin() {

    const loginData = {
      email: this.email,
      password: this.password
    };

    this.http.post<any>(
      'http://localhost:5000/api/auth/login',
      loginData
    ).subscribe({

      next: (response) => {
        console.log('Login response:', response);

        localStorage.setItem('token', response.data.token);

        this.router.navigate(['/success'], {
          queryParams: { type: 'login' }
        });
      },

      error: (error) => {
        console.error('Login error:', error);

        this.errorMessage =
          error.error?.message || 'Login failed. Please try again.';
      }

    });
  }
}

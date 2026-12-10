import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {

  private http = inject(HttpClient);
  private router = inject(Router);

  fullName = '';
  email = '';
  password = '';
  errorMessage = '';

  onSignup() {

    const signupData = {
      name: this.fullName,
      email: this.email,
      password: this.password
    };

    this.http.post<any>(
      'http://localhost:5000/api/auth/signup',
      signupData
    ).subscribe({

      next: (response) => {
        console.log('Signup response:', response);

        this.router.navigate(['/success'], {
          queryParams: { type: 'signup' }
        });
      },

      error: (error) => {
        console.error('Signup error:', error);

        this.errorMessage =
          error.error?.message || 'Registration failed. Please try again.';
      }

    });
  }
}

import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {
  private authService = inject(AuthService);
  private router = inject(Router);

  fullName = '';
  email = '';
  password = '';
  errorMessage = '';

  onSignup(): void {
    this.errorMessage = '';

    this.authService.signup({
      name: this.fullName,
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        console.log('Signup successful:', response);
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Registration failed. Please try again.';
      }
    });
    this.router.navigate(['/success'], {
  queryParams: { type: 'signup' }
});
  }
}

import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [],
  templateUrl: './success.html',
  styleUrl: './success.css'
})
export class Success implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  title = '';
  message = '';
  buttonText = '';
  successType = '';

  ngOnInit() {
    this.successType =
      this.route.snapshot.queryParamMap.get('type') || 'signup';

    if (this.successType === 'login') {
      this.title = 'Login Successful!';
      this.message = 'You have logged in successfully.';
      this.buttonText = 'Go to Dashboard';
    } else {
      this.title = 'Registration Successful!';
      this.message = 'Your account has been created successfully.';
      this.buttonText = 'Go to Login';
    }
  }

  continue() {
    if (this.successType === 'login') {
      this.router.navigate(['/dashboard']);
    } else {
      this.router.navigate(['/login']);
    }
  }
}

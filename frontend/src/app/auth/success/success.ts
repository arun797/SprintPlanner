import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [],
  templateUrl: './success.html',
  styleUrl: './success.css'
})
export class Success {

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  successType = '';

  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {
      this.successType = params['type'] || 'login';
    });
  }

  goToLogin(): void {

    this.router.navigate(['/login']);
  }

  goToDashboard(): void {

    this.router.navigate(['/projects', '1', 'backlog']);
  }
}
import { Component, inject } from '@angular/core';

import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  private authService = inject(AuthService);
  private router = inject(Router);

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  showNavigation(): boolean {

    const url = this.router.url.split('?')[0];

    return this.isLoggedIn() &&
      !['/login', '/signup', '/success', '/'].includes(url);
  }

  // Get project ID from current URL
  getProjectId(): string | null {

    const url = this.router.url.split('?')[0];

    const match = url.match(/^\/projects\/(\d+)(?:\/|$)/);

    return match ? match[1] : null;
  }

  logout(): void {

    this.authService.logout();

    localStorage.removeItem('selectedProjectId');

    this.router.navigate(['/login']);
  }
}
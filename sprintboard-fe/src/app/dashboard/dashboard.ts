
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProjectService } from '../services/project.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private router = inject(Router);
  private projectService = inject(ProjectService);
  private cdr = inject(ChangeDetectorRef);

  totalProjects = 0;
  projects: any[] = [];
  teamMembers = 0;
  myIssues = 0;

  errorMessage = '';
  isLoading = false;

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.projectService.getProjects().subscribe({

      next: (response: any) => {

        console.log('API Response:', response);

        this.projects = Array.isArray(response?.data)
          ? response.data
          : [];

        this.totalProjects = Number(
          response?.pagination?.total ?? this.projects.length
        );

        console.log('Projects Count:', this.projects.length);
        console.log('Total Projects:', this.totalProjects);

        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Dashboard API Error:', error);

        this.projects = [];
        this.totalProjects = 0;

        this.errorMessage =
          error.error?.message || 'Unable to load projects.';

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}


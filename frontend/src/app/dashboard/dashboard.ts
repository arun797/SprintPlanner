import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ProjectService } from '../services/project.service';
import { AuthService } from '../services/auth';
import { DashboardService } from '../services/dashboard.service';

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
  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);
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

    forkJoin({

      projects: this.projectService.getProjects(),

      summary: this.dashboardService.getSummary()

    }).subscribe({

      next: ({ projects, summary }) => {

        // Project cards
        this.projects = Array.isArray(projects.data)
          ? projects.data
          : [];

        // Dashboard counters
        this.totalProjects = summary.data.totalProjects;

        this.myIssues = summary.data.myIssues;

        this.teamMembers = summary.data.teamMembers;

        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        this.projects = [];

        this.totalProjects = 0;
        this.myIssues = 0;
        this.teamMembers = 0;

        this.errorMessage =
          error.error?.message ||
          'Unable to load dashboard data.';

        this.isLoading = false;

        this.cdr.detectChanges();
      }
    });
  }

  logout(): void {

    this.authService.logout();

    localStorage.removeItem('selectedProjectId');

    this.router.navigate(['/login']);
  }
}
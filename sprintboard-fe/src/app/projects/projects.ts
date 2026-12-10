
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class Projects implements OnInit {

  private apiUrl = 'http://localhost:5000/api/projects';

  // Form properties
  showForm = false;
  projectName = '';
  projectKey = '';
  description = '';

  // Project data
  projects: any[] = [];

  // Messages
  successMessage = '';
  errorMessage = '';

  // Loading states
  isLoading = false;
  isSaving = false;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  // Get JWT token
  getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Load all projects
  loadProjects(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<any>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({

      next: (response) => {
        this.projects = Array.isArray(response?.data)
          ? response.data
          : [];

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.projects = [];
        this.isLoading = false;

        this.errorMessage =
          error.error?.message || 'Unable to load projects.';

        this.cdr.detectChanges();
      }
    });
  }

  // Open create project form
  openForm(): void {
    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  // Create new project
  saveProject(): void {
    const project = {
      name: this.projectName.trim(),
      key: this.projectKey.trim().toUpperCase(),
      description: this.description.trim()
    };

    if (!project.name || !project.key) {
      this.errorMessage = 'Project name and key are required.';
      return;
    }

    if (!/^[A-Z]{2,5}$/.test(project.key)) {
      this.errorMessage =
        'Project key must contain 2 to 5 letters.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.http.post<any>(
      this.apiUrl,
      project,
      { headers: this.getHeaders() }
    ).subscribe({

      next: (response) => {
        this.successMessage =
          response.message || 'Project created successfully!';

        this.projectName = '';
        this.projectKey = '';
        this.description = '';

        this.showForm = false;
        this.isSaving = false;

        this.loadProjects();
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Project creation failed.';

        this.isSaving = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Cancel form
  cancelForm(): void {
    this.showForm = false;

    this.projectName = '';
    this.projectKey = '';
    this.description = '';

    this.errorMessage = '';
  }

}


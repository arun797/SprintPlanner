
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css'
})
export class ProjectDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private apiUrl = 'http://localhost:5000/api/projects';

  project: any = null;
  isLoading = true;
  isEditing = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  editProject = {
    name: '',
    key: '',
    description: ''
  };

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  ngOnInit(): void {
    const projectId = this.route.snapshot.paramMap.get('id');

    if (projectId) {
      this.loadProject(projectId);
    } else {
      this.isLoading = false;
      this.errorMessage = 'Project ID not found.';
    }
  }

  loadProject(id: string): void {
    this.http.get<any>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        this.project = response.data || response;

        // Save selected project ID for Members page
        localStorage.setItem('selectedProjectId', id);

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load project details.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  startEdit(): void {
    this.editProject = {
      name: this.project.name || '',
      key: this.project.key || '',
      description: this.project.description || ''
    };

    this.isEditing = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.errorMessage = '';
  }

  saveProject(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) return;

    const name = this.editProject.name.trim();
    const key = this.editProject.key.trim().toUpperCase();
    const description = this.editProject.description.trim();

    if (!name || !key) {
      this.errorMessage = 'Project name and key are required.';
      return;
    }

    if (!/^[A-Z]{2,5}$/.test(key)) {
      this.errorMessage = 'Project key must contain 2 to 5 letters.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.http.patch<any>(`${this.apiUrl}/${id}`, {
      name,
      key,
      description
    }, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        this.project = response.data || {
          ...this.project,
          name,
          key,
          description
        };

        this.isEditing = false;
        this.isSaving = false;
        this.successMessage = 'Project updated successfully!';
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to update project.';
        this.isSaving = false;
        this.cdr.detectChanges();
      }
    });
  }

  deleteProject(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete this project?'
    );

    if (!confirmed) return;

    this.http.delete<any>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        // Clear selected project ID
        localStorage.removeItem('selectedProjectId');

        this.router.navigate(['/projects']);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to delete project.';
        this.cdr.detectChanges();
      }
    });
  }
}

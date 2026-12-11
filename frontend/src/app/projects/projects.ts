import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../services/project.service';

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

  private projectService = inject(ProjectService);
  private cdr = inject(ChangeDetectorRef);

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

  ngOnInit(): void {
    this.loadProjects();
  }

  // GET ALL PROJECTS
  loadProjects(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.projectService.getProjects().subscribe({

      next: (response) => {

        this.projects = Array.isArray(response.data)
          ? response.data
          : [];

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {

        this.projects = [];
        this.isLoading = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to load projects.';

        this.cdr.detectChanges();
      }
    });
  }

  // OPEN CREATE FORM
  openForm(): void {

    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  // CREATE PROJECT
  saveProject(): void {

    const project = {
      name: this.projectName.trim(),
      key: this.projectKey.trim().toUpperCase(),
      description: this.description.trim()
    };

    if (!project.name || !project.key) {
      this.errorMessage =
        'Project name and key are required.';
      return;
    }

    if (!/^[A-Z]{2,5}$/.test(project.key)) {
      this.errorMessage =
        'Project key must contain 2 to 5 letters.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.projectService.createProject(project).subscribe({

      next: (response) => {

        this.successMessage =
          response.message ||
          'Project created successfully!';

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
          error.error?.message ||
          'Project creation failed.';

        this.isSaving = false;
        this.cdr.detectChanges();
      }
    });
  }

  // CANCEL FORM
  cancelForm(): void {

    this.showForm = false;
    this.projectName = '';
    this.projectKey = '';
    this.description = '';
    this.errorMessage = '';
  }
}
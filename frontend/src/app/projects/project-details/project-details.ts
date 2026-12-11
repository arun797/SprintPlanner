import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { ProjectService } from '../../services/project.service';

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
  private projectService = inject(ProjectService);
  private cdr = inject(ChangeDetectorRef);

  projectId = '';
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

  ngOnInit(): void {
    this.projectId =
      this.route.snapshot.paramMap.get('projectId') || '';

    if (this.projectId) {
      this.loadProject(this.projectId);
    } else {
      this.isLoading = false;
      this.errorMessage = 'Project ID not found.';
    }
  }

  // GET PROJECT DETAILS
  loadProject(id: string): void {

    this.isLoading = true;

    this.projectService.getProjectById(id).subscribe({

      next: (response) => {
        this.project = response.data;

        localStorage.setItem('selectedProjectId', id);

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          'Unable to load project details.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // OPEN EDIT FORM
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

  // CANCEL EDIT
  cancelEdit(): void {
    this.isEditing = false;
    this.errorMessage = '';
  }

  // UPDATE PROJECT
  saveProject(): void {

    if (!this.projectId) return;

    const name = this.editProject.name.trim();
    const description = this.editProject.description.trim();

    if (!name) {
      this.errorMessage = 'Project name is required.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.projectService.updateProject(
      this.projectId,
      { name, description }
    ).subscribe({

      next: (response) => {

        this.project = {
          ...this.project,
          ...response.data
        };

        this.isEditing = false;
        this.isSaving = false;

        this.successMessage =
          'Project updated successfully!';

        this.cdr.detectChanges();
      },

      error: (error) => {

        this.errorMessage =
          error.error?.message ||
          'Unable to update project.';

        this.isSaving = false;
        this.cdr.detectChanges();
      }
    });
  }

  // DELETE PROJECT
  deleteProject(): void {

    if (!this.projectId) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete this project?'
    );

    if (!confirmed) return;

    this.projectService.deleteProject(
      this.projectId
    ).subscribe({

      next: () => {

        localStorage.removeItem('selectedProjectId');

        this.router.navigate(['/projects']);
      },

      error: (error) => {

        this.errorMessage =
          error.error?.message ||
          'Unable to delete project.';

        this.cdr.detectChanges();
      }
    });
  }
}
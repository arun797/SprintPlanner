
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { CommonModule } from '@angular/common';

import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';

import {
  SprintService,
  CreateSprint
} from '../../../services/sprint';

import { Sprint } from '../../../models/sprint';

@Component({
  selector: 'app-sprint-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './sprint-list.html',
  styleUrl: './sprint-list.css'
})
export class SprintList implements OnInit {
private route = inject(ActivatedRoute);
  private sprintService = inject(SprintService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);

  // Existing project ID
  projectId = this.route.snapshot.paramMap.get('projectId')||'';

  sprints: Sprint[] = [];

  loading = false;
  errorMessage = '';
  successMessage = '';

  expandedSprintId: string | null = null;

  showCreateForm = false;
  isEditMode = false;
  editingSprintId: string | null = null;

  isSubmitting = false;
  createError = '';

  sprintForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    goal: [''],
    start_date: ['', Validators.required],
    end_date: ['', Validators.required]
  });

  ngOnInit(): void {
    this.loadSprints();
  }

  // Load all project sprints
  loadSprints(): void {

    this.loading = true;
    this.errorMessage = '';

    this.sprintService.getSprints(this.projectId).subscribe({

      next: (response) => {
        this.sprints = response;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Load Sprints Error:', error);

        this.errorMessage =
          error.error?.message ||
          error.error?.error ||
          'Unable to load sprints';

        this.loading = false;
        this.cdr.detectChanges();
      }

    });
  }

  // Summary counts
  get totalCount(): number {
    return this.sprints.length;
  }

  get plannedCount(): number {
    return this.sprints.filter(
      s => s.state === 'PLANNED'
    ).length;
  }

  get activeCount(): number {
    return this.sprints.filter(
      s => s.state === 'ACTIVE'
    ).length;
  }

  get completedCount(): number {
    return this.sprints.filter(
      s => s.state === 'COMPLETED'
    ).length;
  }

  // Expand / collapse sprint details
  toggleDetails(id: string): void {
    this.expandedSprintId =
      this.expandedSprintId === id ? null : id;
  }

  // Open create form
  openCreateForm(): void {

    this.isEditMode = false;
    this.editingSprintId = null;
    this.createError = '';
    this.successMessage = '';

    this.sprintForm.reset({
      name: '',
      goal: '',
      start_date: '',
      end_date: ''
    });

    this.showCreateForm = true;
  }

  // Close form
  closeCreateForm(): void {

    this.showCreateForm = false;
    this.isEditMode = false;
    this.editingSprintId = null;
    this.createError = '';
    this.isSubmitting = false;
  }

  // Create / Update sprint
  submitCreateSprint(): void {

    if (this.sprintForm.invalid) {
      this.sprintForm.markAllAsTouched();
      return;
    }

    if (!this.projectId) {
      this.createError = 'Project ID is required.';
      return;
    }

    const sprintData: CreateSprint =
      this.sprintForm.getRawValue();

    if (sprintData.end_date < sprintData.start_date) {
      this.createError =
        'End date must be after or equal to start date.';
      return;
    }

    this.isSubmitting = true;
    this.createError = '';

    // UPDATE SPRINT
    if (this.isEditMode && this.editingSprintId) {

      this.sprintService.updateSprint(
        this.editingSprintId,
        sprintData
      ).subscribe({

        next: () => {
          this.isSubmitting = false;
          this.closeCreateForm();

          this.successMessage =
            'Sprint updated successfully.';

          this.loadSprints();
        },

        error: (error) => {
          console.error('Update Sprint Error:', error);

          this.isSubmitting = false;

          this.createError =
            error.error?.error ||
            error.error?.message ||
            'Unable to update sprint.';
        }

      });

      return;
    }

    // CREATE SPRINT
    this.sprintService.createSprint(
      this.projectId,
      sprintData
    ).subscribe({

      next: (response) => {
        console.log('Sprint Created:', response);

        this.isSubmitting = false;
        this.closeCreateForm();

        this.successMessage =
          'Sprint created successfully.';

        this.loadSprints();
      },

      error: (error) => {
        console.error('Create Sprint Error:', error);

        this.isSubmitting = false;

        this.createError =
          error.error?.error ||
          error.error?.message ||
          'Unable to create sprint.';
      }

    });
  }

  // Edit sprint
  editSprint(sprint: Sprint): void {

    this.isEditMode = true;
    this.editingSprintId = sprint.id;

    this.sprintForm.patchValue({
      name: sprint.name,
      goal: sprint.goal || '',

      start_date: sprint.start_date
        ? sprint.start_date.substring(0, 10)
        : '',

      end_date: sprint.end_date
        ? sprint.end_date.substring(0, 10)
        : ''
    });

    this.createError = '';
    this.showCreateForm = true;
  }

  // Delete sprint
  deleteSprint(sprint: Sprint): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${sprint.name}"?`
    );

    if (!confirmed) return;

    this.sprintService.deleteSprint(sprint.id).subscribe({

      next: () => {

        this.successMessage =
          'Sprint deleted successfully.';

        if (this.expandedSprintId === sprint.id) {
          this.expandedSprintId = null;
        }

        this.loadSprints();
      },

      error: (error) => {
        console.error('Delete Sprint Error:', error);

        this.errorMessage =
          error.error?.error ||
          error.error?.message ||
          'Unable to delete sprint.';
      }

    });
  }

  // Start sprint
  startSprint(sprint: Sprint): void {

    const confirmed = window.confirm(
      `Are you sure you want to start "${sprint.name}"?`
    );

    if (!confirmed) return;

    this.sprintService.startSprint(sprint.id).subscribe({

      next: () => {

        this.successMessage =
          'Sprint started successfully.';

        this.loadSprints();
      },

      error: (error) => {
        console.error('Start Sprint Error:', error);

        this.errorMessage =
          error.error?.error ||
          error.error?.message ||
          'Unable to start sprint.';
      }

    });
  }

  // Complete sprint
  completeSprint(sprint: Sprint): void {

    const confirmed = window.confirm(
      `Are you sure you want to complete "${sprint.name}"?`
    );

    if (!confirmed) return;

    this.sprintService.completeSprint(sprint.id).subscribe({

      next: () => {

        this.successMessage =
          'Sprint completed successfully.';

        this.loadSprints();
      },

      error: (error) => {
        console.error('Complete Sprint Error:', error);

        this.errorMessage =
          error.error?.error ||
          error.error?.message ||
          'Unable to complete sprint.';
      }

    });
  }

  // Date formatting
  formatDate(
    date: string | Date | null | undefined
  ): string {

    if (!date) return '-';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
}

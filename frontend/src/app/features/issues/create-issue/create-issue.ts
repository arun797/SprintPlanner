import { Component, inject, input, output, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { IssueService } from '../../../services/issue';
import { CreateIssuePayload } from '../../../models/issue';
@Component({
  selector: 'app-create-issue',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './create-issue.html',
  styleUrl: './create-issue.css'
})
export class CreateIssue {
  private fb = inject(FormBuilder);
  private issueService = inject(IssueService);
  mode = input<'backlog' | 'issue'>('issue');
  projectId = input.required<string>();
  assignees = input<{ id: string; name: string }[]>([]);
  closeForm = output<void>();
  issueCreated = output<void>();
  isSubmitting = signal(false);
  errorMessage = signal('');
  issueForm = this.fb.group({
    title: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.maxLength(200)
    ]),
    description: this.fb.nonNullable.control(''),
    type: this.fb.nonNullable.control<
      'STORY' | 'TASK' | 'BUG'
    >('TASK'),
    priority: this.fb.nonNullable.control<
      'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    >('MEDIUM'),
    story_points: this.fb.control<number | null>(null),
    assignee_id: this.fb.control<string | null>(null)
  });
  onSubmit(): void {
    if (this.issueForm.invalid || this.isSubmitting()) {
      this.issueForm.markAllAsTouched();
      return;
    }
    const formValue = this.issueForm.getRawValue();
    if (!formValue.title.trim()) {
      this.errorMessage.set('Title is required');
      return;
    }
    const payload: CreateIssuePayload = {
      ...formValue,
      title: formValue.title.trim(),
      description: formValue.description.trim() || null,
      assignee_id: this.mode() === 'backlog'
        ? null
        : formValue.assignee_id
    };
    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.issueService.createIssue(
      this.projectId(),
      payload
    ).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.issueCreated.emit();
      },
      error: (error) => {
        this.errorMessage.set(
          error.error?.error ||
          error.error?.message ||
          'Failed to create item'
        );
        this.isSubmitting.set(false);
      }
    });
  }
  cancel(): void {
    this.closeForm.emit();
  }
}
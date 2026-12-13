import { Component ,OnInit,inject,input,output,signal} from '@angular/core';
import { ReactiveFormsModule,FormsModule,Validators, FormBuilder } from '@angular/forms';
import { IssueService } from '../../../services/issue';
import { Issue,UpdateIssuePayload } from '../../../models/issue';
@Component({
  standalone:true,
  imports: [ReactiveFormsModule],
  selector: 'app-edit-issue',
  styleUrl: './edit-issue.css',
  templateUrl: './edit-issue.html',
})
export class EditIssue implements OnInit{
  private fb = inject(FormBuilder)
  private issueService=inject(IssueService)
  issue=input.required<Issue>()
  assignees = input<{ id: string; name: string }[]>([]);
  closeForm = output<void>();
  issueUpdated = output<void>();
  isSubmitting = signal(false);
  errorMessage = signal('');
  editForm = this.fb.group({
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
    status: this.fb.nonNullable.control<
      'TODO' | 'IN_PROGRESS' | 'DONE'
    >('TODO'),
    story_points: this.fb.control<number | null>(null),
    assignee_id: this.fb.control<string | null>(null)
  });
  ngOnInit(): void {
    const data = this.issue();
    this.editForm.patchValue({
      title: data.title,
      description: data.description || '',
      type: data.type,
      priority: data.priority,
      status: data.status,
      story_points: data.story_points,
      assignee_id: data.assignee_id
    });
  }
  onSubmit(): void {
    if (this.editForm.invalid || this.isSubmitting()) {
      this.editForm.markAllAsTouched();
      return;
    }
    const formValue = this.editForm.getRawValue();
    if (!formValue.title.trim()) {
      this.errorMessage.set('Title is required');
      return;
    }
    const payload: UpdateIssuePayload = {
      ...formValue,
      title: formValue.title.trim(),
      description: formValue.description.trim() || null
    };
    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.issueService.updateIssue(
      this.issue().id,
      payload
    ).subscribe({
      next: (data) => {
        console.log('Issue Updated:', data);
        this.isSubmitting.set(false);
        this.issueUpdated.emit();
      },
      error: (error) => {
        this.errorMessage.set(
          error.error?.error ||
          error.error?.message ||
          'Failed to update issue'
        );
        this.isSubmitting.set(false);
      }
    });
  }
  cancel(): void {
    this.closeForm.emit();
  }
}

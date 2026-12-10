import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink,
  Router
} from '@angular/router';
import { Comments } from '../../comments/comments';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { IssueService } from '../../../services/issue';
import { Issue } from '../../../models/issue';
import { EditIssue } from '../edit-issue/edit-issue';

@Component({
  selector: 'app-issue-details',
  standalone: true,
  imports: [RouterLink, DatePipe, EditIssue,Comments],
  templateUrl: './issue-details.html',
  styleUrl: './issue-details.css'
})
export class IssueDetails implements OnInit {
  // Dependency Injection
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private issueService = inject(IssueService);
  // Issue Details Signal
  selectedIssue = signal<Issue | null>(null);
  isLoading = signal(false);
  errorMessage = signal('');
  issueId = '';
  // Edit Issue Signals
  isEditFormVisible = signal(false);
  assignees = signal<{ id: string; name: string }[]>([]);
  // Delete Issue Signals
  isDeleteFormVisible = signal(false);
  isDeleting = signal(false);
  deleteError = signal('');
  // Component Initalization

  ngOnInit(): void {
    this.issueId =
      this.route.snapshot.paramMap.get('issueId') || '';
    if (this.issueId) {
      this.loadIssue();
    } else {
      this.errorMessage.set('Issue ID not found');
    }

  }
  // Fetch Issue Details
  loadIssue(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.issueService.getIssueById(this.issueId)
      .subscribe({
        next: (data: Issue) => {
          this.selectedIssue.set(data);
          this.isLoading.set(false);
          console.log('Selected Issue:', data);
        },
        error: (error: HttpErrorResponse) => {
          this.selectedIssue.set(null);
          this.errorMessage.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to fetch issue details'
          );
          this.isLoading.set(false);
        }
      });
  }
  // Fetch Available Assignees
  loadAssignees(projectId: string): void {
    this.issueService.getAllIssues(projectId)
      .subscribe({
        next: (issues: Issue[]) => {
          const members = new Map<string, string>();
          issues.forEach(issue => {
            if (issue.assignee) {
              members.set(
                issue.assignee.id,
                issue.assignee.name
              );
            }
          });
          const currentAssignee =
            this.selectedIssue()?.assignee;
          if (currentAssignee) {
            members.set(
              currentAssignee.id,
              currentAssignee.name
            );
          }
          this.assignees.set(
            Array.from(members, ([id, name]) => ({
              id,
              name
            }))
          );
        },
        error: (error) => {
          console.error(
            'Failed to fetch assignees:',
            error
          );
        }
      });
  }
  // =========================
  // EDIT ISSUE FUNCTIONALITY
  // =========================
  openEditForm(): void {
    const issue = this.selectedIssue();
    if (!issue) {
      return;
    }
    this.assignees.set(
      issue.assignee
        ? [{
            id: issue.assignee.id,
            name: issue.assignee.name
          }]
        : []
    );
    this.loadAssignees(issue.project_id);
    this.isEditFormVisible.set(true);
  }
  closeEditForm(): void {
    this.isEditFormVisible.set(false);
  }
  onIssueUpdated(): void {
    this.closeEditForm();
    this.loadIssue();
  }

  // ===========================
  // DELETE ISSUE FUNCTIONALITY
  // ===========================
  openDeleteForm(): void {
    if (!this.selectedIssue()) {
      return;
    }
    console.log('Delete button clicked');
    this.deleteError.set('');
    this.isDeleteFormVisible.set(true);
    console.log(
      'Delete modal visible:',
      this.isDeleteFormVisible()
    );
  }
  closeDeleteForm(): void {
    if (this.isDeleting()) {
      return;
    }
    this.isDeleteFormVisible.set(false);
  }
  deleteIssue(): void {
    const issue = this.selectedIssue();
    if (!issue || this.isDeleting()) {
      return;
    }
    this.isDeleting.set(true);
    this.deleteError.set('');
    this.issueService.deleteIssue(issue.id)
      .subscribe({
        next: (response) => {
          console.log(response.message);
          this.isDeleting.set(false);
          this.isDeleteFormVisible.set(false);
          this.selectedIssue.set(null);
          this.router.navigate([
            '/projects',
            issue.project_id,
            'backlog'
          ]);
        },
        error: (error: HttpErrorResponse) => {
          console.error('Delete Issue Error:', error);
          this.deleteError.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to delete issue'
          );
          this.isDeleting.set(false);
        }
      });
  }
}
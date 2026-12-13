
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

import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { IssueService } from '../../../services/issue';
import { MemberService } from '../../../services/member.service';

import { Issue } from '../../../models/issue';

import { EditIssue } from '../edit-issue/edit-issue';
import { Comments } from '../../comments/comments';
import { Attachments } from '../../attachments/attachments';
@Component({
  selector: 'app-issue-details',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    EditIssue,
    Comments,
    Attachments
  ],
  templateUrl: './issue-details.html',
  styleUrl: './issue-details.css'
})
export class IssueDetails implements OnInit {

  // Dependency Injection

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private issueService = inject(IssueService);
  private memberService = inject(MemberService);

  // Issue Details Signals

  selectedIssue = signal<Issue | null>(null);

  isLoading = signal(false);
  errorMessage = signal('');

  issueId = '';

  // Edit Issue Signals

  isEditFormVisible = signal(false);

  assignees = signal<{
    id: string;
    name: string;
  }[]>([]);

  isLoadingAssignees = signal(false);

  // Delete Issue Signals

  isDeleteFormVisible = signal(false);
  isDeleting = signal(false);
  deleteError = signal('');

  // Component Initialization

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

  // Fetch all Project Members

  loadAssignees(projectId: string): void {

    if (this.isLoadingAssignees()) return;

    this.isLoadingAssignees.set(true);

    this.memberService.getMembers(projectId)
      .subscribe({

        next: (response) => {

          const members = response.data || [];

          this.assignees.set(
            members.map(
              (member: {
                user: {
                  id: string;
                  name: string;
                }
              }) => ({
                id: String(member.user.id),
                name: member.user.name
              })
            )
          );

          this.isLoadingAssignees.set(false);

          console.log(
            'Available Assignees:',
            this.assignees()
          );

          // Open Edit Form after members are loaded

          this.isEditFormVisible.set(true);
        },

        error: (error: HttpErrorResponse) => {

          console.error(
            'Failed to fetch project members:',
            error
          );

          this.isLoadingAssignees.set(false);

          window.alert(
            error.error?.message ||
            'Failed to load project members. Please try again.'
          );
        }

      });
  }

  // =========================
  // EDIT ISSUE FUNCTIONALITY
  // =========================

  openEditForm(): void {

    const issue = this.selectedIssue();

    if (!issue || this.isLoadingAssignees()) {
      return;
    }

    this.assignees.set([]);

    this.loadAssignees(issue.project_id);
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

    this.deleteError.set('');

    this.isDeleteFormVisible.set(true);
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

          console.error(
            'Delete Issue Error:',
            error
          );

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

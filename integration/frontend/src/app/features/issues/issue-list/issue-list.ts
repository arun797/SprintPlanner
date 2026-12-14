import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { IssueService } from '../../../services/issue';
import { MemberService } from '../../../services/member.service';
import { Issue, UpdateIssuePayload } from '../../../models/issue';
import { CreateIssue } from '../create-issue/create-issue';
@Component({
  selector: 'app-issue-list',
  standalone: true,
  imports: [FormsModule, RouterLink, CreateIssue],
  templateUrl: './issue-list.html',
  styleUrl: './issue-list.css'
})
export class IssueList implements OnInit {
  private issueService = inject(IssueService);
  private memberService = inject(MemberService);
  private route = inject(ActivatedRoute);
  projectId = '';
  issues = signal<Issue[]>([]);
  assignees = signal<{ id: string; name: string }[]>([]);
  isLoading = signal(false);
  isMembersLoading = signal(false);
  membersError = signal('');
  isCreateFormVisible = signal(false);
  updatingIssueId = signal<string | null>(null);
  deletingIssueId = signal<string | null>(null);
  errorMessage = signal('');
  successMessage = signal('');
  actionError = signal('');
  // Filters
  searchText = signal('');
  selectedType = signal('ALL');
  selectedStatus = signal('ALL');
  selectedPriority = signal('ALL');
  selectedAssignee = signal('ALL');
  // Summary counts
  totalIssues = computed(() => this.issues().length);
  todoCount = computed(() =>
    this.issues().filter(issue => issue.status === 'TODO').length
  );
  inProgressCount = computed(() =>
    this.issues().filter(issue => issue.status === 'IN_PROGRESS').length
  );
  doneCount = computed(() =>
    this.issues().filter(issue => issue.status === 'DONE').length
  );
  // Search and filter
  filteredIssues = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    return this.issues().filter(issue =>
      (issue.title.toLowerCase().includes(search) ||
       issue.key.toLowerCase().includes(search)) &&
      (this.selectedType() === 'ALL' ||
       issue.type === this.selectedType()) &&
      (this.selectedStatus() === 'ALL' ||
       issue.status === this.selectedStatus()) &&
      (this.selectedPriority() === 'ALL' ||
       issue.priority === this.selectedPriority()) &&
      (this.selectedAssignee() === 'ALL' ||
       (this.selectedAssignee() === 'UNASSIGNED'
         ? issue.assignee_id === null
         : issue.assignee_id === this.selectedAssignee()))
    );
  });
  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('projectId') || '';
    if (!this.projectId) {
      this.errorMessage.set('Project ID not found');
      return;
    }
    this.loadIssues();
    this.loadAssignees();
  }
  // Fetch all project issues
  loadIssues(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.issueService.getAllIssues(this.projectId)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (data) => this.issues.set(data),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to load issues'
          );
        }
      });
  }
  // Fetch project members
  loadAssignees(): void {
    this.isMembersLoading.set(true);
    this.membersError.set('');
    this.memberService.getMembers(this.projectId)
      .pipe(finalize(() => this.isMembersLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.assignees.set(
            (response.data || []).map(
              (member: { user: { id: string; name: string } }) => ({
                id: String(member.user.id),
                name: member.user.name
              })
            )
          );
        },
        error: (error: HttpErrorResponse) => {
          this.assignees.set([]);
          this.membersError.set(
            error.error?.message || 'Failed to load project members'
          );
        }
      });
  }
  // Create issue
  openCreateForm(): void {
    this.loadAssignees();
    this.isCreateFormVisible.set(true);
  }
  closeCreateForm(): void {
    this.isCreateFormVisible.set(false);
  }
  onIssueCreated(): void {
    this.closeCreateForm();
    this.resetFilters();
    this.loadIssues();
    this.successMessage.set('Issue created successfully.');
  }
  // Common update method
  updateIssue(
    issue: Issue,
    payload: UpdateIssuePayload,
    message: string
  ): void {
    if (this.updatingIssueId() !== null ||
        this.deletingIssueId() !== null) return;
    this.updatingIssueId.set(issue.id);
    this.actionError.set('');
    this.successMessage.set('');
    this.issueService.updateIssue(issue.id, payload)
      .pipe(finalize(() => this.updatingIssueId.set(null)))
      .subscribe({
        next: (updatedIssue) => {
          this.issues.update(items =>
            items.map(item =>
              item.id === updatedIssue.id ? updatedIssue : item
            )
          );
          this.successMessage.set(message);
        },
        error: (error: HttpErrorResponse) => {
          this.actionError.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to update issue'
          );
          this.loadIssues();
        }
      });
  }
  // Update issue status
  updateStatus(issue: Issue, status: Issue['status']): void {
    this.updateIssue(
      issue,
      { status },
      'Issue status updated successfully.'
    );
  }
  // Assign issue to team member
  updateAssignee(issue: Issue, assigneeId: string | null): void {
    this.updateIssue(
      issue,
      { assignee_id: assigneeId || null },
      'Issue assignment updated successfully.'
    );
  }
  // Update priority
  updatePriority(issue: Issue, priority: Issue['priority']): void {
    this.updateIssue(
      issue,
      { priority },
      'Issue priority updated successfully.'
    );
  }
  // Delete issue
  deleteIssue(issue: Issue): void {
    if (this.deletingIssueId() !== null ||
        this.updatingIssueId() !== null) return;
    if (!window.confirm(`Delete ${issue.key}: ${issue.title}?`)) return;
    this.deletingIssueId.set(issue.id);
    this.actionError.set('');
    this.successMessage.set('');
    this.issueService.deleteIssue(issue.id)
      .pipe(finalize(() => this.deletingIssueId.set(null)))
      .subscribe({
        next: () => {
          this.issues.update(items =>
            items.filter(item => item.id !== issue.id)
          );
          this.successMessage.set('Issue deleted successfully.');
        },
        error: (error: HttpErrorResponse) => {
          this.actionError.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to delete issue'
          );
        }
      });
  }
  // Reset filters
  resetFilters(): void {
    this.searchText.set('');
    this.selectedType.set('ALL');
    this.selectedStatus.set('ALL');
    this.selectedPriority.set('ALL');
    this.selectedAssignee.set('ALL');
  }
  refreshIssues(): void {
    this.successMessage.set('');
    this.actionError.set('');
    this.loadIssues();
    this.loadAssignees();
  }
}
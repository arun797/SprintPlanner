import { ActivatedRoute } from '@angular/router';
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface BoardUser {
  id?: number;
  name?: string;
}

interface BoardIssue {
  id: number | string;
  number?: number;
  title: string;
  description?: string;
  type?: string;
  priority?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  story_points?: number;
  users_issues_assignee_idTousers?: BoardUser | null;
}

interface BoardSprint {
  id: number | string;
  name: string;
  goal?: string;
  start_date?: string;
  end_date?: string;
  state?: string;
}

interface BoardResponse {
  sprint: BoardSprint;
  columns: {
    todo: BoardIssue[];
    inProgress: BoardIssue[];
    done: BoardIssue[];
  };
}

type IssueStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './board.html',
  styleUrl: './board.css'
})
export class BoardComponent implements OnInit {

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  projectId = this.route.snapshot.paramMap.get('projectId') || '';
  private apiUrl = 'http://localhost:3000/api';

  sprint: BoardSprint | null = null;

  todoIssues: BoardIssue[] = [];
  inProgressIssues: BoardIssue[] = [];
  doneIssues: BoardIssue[] = [];

  loading = false;
  errorMessage = '';
  updatingIssueId: number | string | null = null;

  draggedIssue: BoardIssue | null = null;

  searchTerm = '';
  priorityFilter = 'ALL';

  ngOnInit(): void {
    this.loadBoard();
  }

  loadBoard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<BoardResponse>(
      `${this.apiUrl}/projects/${this.projectId}/board`
    ).subscribe({
      next: (response) => {
        this.sprint = response.sprint;
        this.todoIssues = response.columns?.todo || [];
        this.inProgressIssues = response.columns?.inProgress || [];
        this.doneIssues = response.columns?.done || [];

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Board Loading Error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load board. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get totalIssues(): number {
    return this.todoIssues.length +
      this.inProgressIssues.length +
      this.doneIssues.length;
  }

  get completedPercentage(): number {
    return this.totalIssues
      ? Math.round((this.doneIssues.length / this.totalIssues) * 100)
      : 0;
  }

  get totalStoryPoints(): number {
    return [
      ...this.todoIssues,
      ...this.inProgressIssues,
      ...this.doneIssues
    ].reduce((total, issue) => total + (Number(issue.story_points) || 0), 0);
  }

  get completedStoryPoints(): number {
    return this.doneIssues.reduce(
      (total, issue) => total + (Number(issue.story_points) || 0),
      0
    );
  }

  get filteredTodoIssues(): BoardIssue[] {
    return this.filterIssues(this.todoIssues);
  }

  get filteredInProgressIssues(): BoardIssue[] {
    return this.filterIssues(this.inProgressIssues);
  }

  get filteredDoneIssues(): BoardIssue[] {
    return this.filterIssues(this.doneIssues);
  }

  private filterIssues(issues: BoardIssue[]): BoardIssue[] {
    const search = this.searchTerm.trim().toLowerCase();

    return issues.filter(issue => {
      const matchesSearch =
        !search ||
        issue.title?.toLowerCase().includes(search) ||
        String(issue.number || issue.id).includes(search) ||
        issue.description?.toLowerCase().includes(search) ||
        issue.users_issues_assignee_idTousers?.name?.toLowerCase().includes(search);

      const matchesPriority =
        this.priorityFilter === 'ALL' ||
        issue.priority?.toUpperCase() === this.priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
  }

  onPriorityChange(value: string): void {
    this.priorityFilter = value;
  }

  onDragStart(issue: BoardIssue, event: DragEvent): void {
    this.draggedIssue = issue;

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(issue.id));
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  onDrop(event: DragEvent, newStatus: IssueStatus): void {
    event.preventDefault();

    if (!this.draggedIssue) {
      return;
    }

    const issue = this.draggedIssue;
    this.draggedIssue = null;

    if (issue.status === newStatus) {
      return;
    }

    this.updateIssueStatus(issue, newStatus);
  }

  onDragEnd(): void {
    this.draggedIssue = null;
  }

  updateIssueStatus(issue: BoardIssue, newStatus: IssueStatus): void {
    const previousStatus = issue.status;

    this.updatingIssueId = issue.id;

    this.http.patch(
      `${this.apiUrl}/issues/${issue.id}/status`,
      { status: newStatus }
    ).subscribe({
      next: () => {
        this.removeIssueFromColumns(issue.id);

        issue.status = newStatus;

        if (newStatus === 'TODO') {
          this.todoIssues = [...this.todoIssues, issue];
        } else if (newStatus === 'IN_PROGRESS') {
          this.inProgressIssues = [...this.inProgressIssues, issue];
        } else {
          this.doneIssues = [...this.doneIssues, issue];
        }

        this.updatingIssueId = null;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Update Status Error:', error);

        issue.status = previousStatus;
        this.updatingIssueId = null;

        alert(
          error.error?.message || 'Unable to update issue status.'
        );

        this.cdr.detectChanges();
      }
    });
  }

  private removeIssueFromColumns(issueId: number | string): void {
    this.todoIssues = this.todoIssues.filter(i => i.id !== issueId);
    this.inProgressIssues = this.inProgressIssues.filter(i => i.id !== issueId);
    this.doneIssues = this.doneIssues.filter(i => i.id !== issueId);
  }

  getInitials(name?: string): string {
    if (!name) return 'UN';

    return name
      .trim()
      .split(/\s+/)
      .map(part => part.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  getPriorityClass(priority?: string): string {
    switch (priority?.toUpperCase()) {
      case 'HIGH':
        return 'priority-high';
      case 'MEDIUM':
        return 'priority-medium';
      case 'LOW':
        return 'priority-low';
      default:
        return 'priority-default';
    }
  }

  getTypeClass(type?: string): string {
    switch (type?.toUpperCase()) {
      case 'BUG':
        return 'type-bug';
      case 'STORY':
        return 'type-story';
      case 'TASK':
        return 'type-task';
      default:
        return 'type-default';
    }
  }

  refreshBoard(): void {
    this.loadBoard();
  }

  trackByIssueId(index: number, issue: BoardIssue): number | string {
    return issue.id;
  }
}

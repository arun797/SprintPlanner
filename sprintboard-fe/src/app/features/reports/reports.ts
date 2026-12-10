
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface SprintHistoryItem {
  id?: number | string;
  sprint_id?: number | string;
  name?: string;
  sprint?: {
    id?: number | string;
    name?: string;
    state?: string;
  };
  [key: string]: any;
}

interface SprintSummary {
  totalIssues: number;
  completedIssues: number;
  incompleteIssues: number;
  plannedStoryPoints: number;
  completedStoryPoints: number;
  completionPercentage: number;
}

interface ReportIssue {
  id: number | string;
  number?: number;
  title: string;
  type?: string;
  priority?: string;
  status?: string;
  story_points?: number;
  users_issues_assignee_idTousers?: {
    name?: string;
  };
}

interface SprintReport {
  sprint: {
    id: number | string;
    name: string;
    goal?: string;
    start_date?: string;
    end_date?: string;
    state?: string;
  };
  summary: SprintSummary;
  completedIssueList: ReportIssue[];
  incompleteIssueList: ReportIssue[];
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class ReportsComponent implements OnInit {

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  projectId = 1;
  private apiUrl = 'http://localhost:5000/api';

  sprintHistory: SprintHistoryItem[] = [];
  selectedSprintId = '';

  report: SprintReport | null = null;

  loadingHistory = false;
  loadingReport = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadSprintHistory();
  }

  private getResponseData(response: any): any {
    return response?.data ?? response?.reports ?? response;
  }

  private getSprintId(item: SprintHistoryItem): string {
    return String(
      item.sprint?.id ??
      item.sprint_id ??
      item.id ??
      ''
    );
  }

  getSprintName(item: SprintHistoryItem): string {
    return item.sprint?.name ??
      item.name ??
      `Sprint ${this.getSprintId(item)}`;
  }

  loadSprintHistory(): void {
    this.loadingHistory = true;
    this.errorMessage = '';

    this.http.get<any>(
      `${this.apiUrl}/projects/${this.projectId}/reports/sprints`
    ).subscribe({
      next: (response) => {
        const data = this.getResponseData(response);

        this.sprintHistory = Array.isArray(data)
          ? data
          : Array.isArray(data?.sprints)
            ? data.sprints
            : [];

        this.loadingHistory = false;

        if (this.sprintHistory.length > 0) {
          this.selectedSprintId = this.getSprintId(
            this.sprintHistory[0]
          );

          this.loadSprintReport(this.selectedSprintId);
        } else {
          this.report = null;
        }

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Sprint History Error:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load sprint reports.';

        this.loadingHistory = false;
        this.cdr.detectChanges();
      }
    });
  }

  onSprintChange(sprintId: string): void {
    this.selectedSprintId = sprintId;
    this.loadSprintReport(sprintId);
  }

  loadSprintReport(sprintId: string): void {
    if (!sprintId) return;

    this.loadingReport = true;
    this.errorMessage = '';
    this.report = null;

    this.http.get<SprintReport>(
      `${this.apiUrl}/sprints/${sprintId}/report`
    ).subscribe({
      next: (response) => {
        this.report = response;
        this.loadingReport = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Sprint Report Error:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load this sprint report.';

        this.loadingReport = false;
        this.cdr.detectChanges();
      }
    });
  }

  get completionPercentage(): number {
    return Number(
      this.report?.summary?.completionPercentage || 0
    );
  }

  get plannedStoryPoints(): number {
    return Number(
      this.report?.summary?.plannedStoryPoints || 0
    );
  }

  get completedStoryPoints(): number {
    return Number(
      this.report?.summary?.completedStoryPoints || 0
    );
  }

  get incompleteStoryPoints(): number {
    return Math.max(
      0,
      this.plannedStoryPoints - this.completedStoryPoints
    );
  }

  get completedIssues(): ReportIssue[] {
    return this.report?.completedIssueList || [];
  }

  get incompleteIssues(): ReportIssue[] {
    return this.report?.incompleteIssueList || [];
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

  refreshReports(): void {
    this.loadSprintHistory();
  }
}

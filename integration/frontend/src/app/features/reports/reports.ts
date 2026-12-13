
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';

interface SprintHistoryItem {
  id?: number | string;
  name?: string;
  goal?: string;
  start_date?: string;
  end_date?: string;
  completed_at?: string;
  totalIssues?: number;
  completedIssues?: number;
  incompleteIssues?: number;
  plannedStoryPoints?: number;
  completedStoryPoints?: number;
  completionPercentage?: number;
  sprint_id?: number | string;

  sprint?: {
    id?: number | string;
    name?: string;
    goal?: string;
    state?: string;
    completed_at?: string;
  };

  summary?: SprintSummary;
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
  key?: string;
  title: string;
  type?: string;
  priority?: string;
  status?: string;
  story_points?: number | null;
  assignee_id?: string | number | null;

  users_issues_assignee_idTousers?: {
    id?: number | string;
    name?: string;
    avatar_color?: string | null;
  } | null;
}

interface SprintReport {
  sprint: {
    id: number | string;
    name: string;
    goal?: string;
    start_date?: string;
    end_date?: string;
    completed_at?: string;
    state?: string;
  };

  project?: {
    id: number | string;
    key: string;
    name: string;
  };

  summary: SprintSummary;
  completedIssueList: ReportIssue[];
  incompleteIssueList: ReportIssue[];
}

interface ActiveSprint {
  id: number | string;
  name: string;
  goal?: string;
  state: string;
  start_date?: string;
  end_date?: string;
  issues?: ReportIssue[];
  issueCount?: number;
  totalStoryPoints?: number;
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
  private route = inject(ActivatedRoute);

  private apiUrl = 'http://localhost:5000/api';

  projectId = '';

  sprintHistory: SprintHistoryItem[] = [];
  activeSprint: ActiveSprint | null = null;

  selectedSprintId = '';
  report: SprintReport | null = null;

  loadingHistory = false;
  loadingReport = false;
  loadingActiveSprint = false;

  historyError = '';
  reportError = '';
  errorMessage = '';

  private reportRequestId = 0;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const projectId = params.get('projectId') || '';

      if (!projectId) {
        this.errorMessage = 'Project ID not found';
        return;
      }

      this.projectId = projectId;

      this.resetPage();
      this.loadSprintHistory();
      this.loadActiveSprint();
    });
  }

  private resetPage(): void {
    this.sprintHistory = [];
    this.activeSprint = null;
    this.selectedSprintId = '';
    this.report = null;

    this.historyError = '';
    this.reportError = '';
    this.errorMessage = '';

    this.reportRequestId++;
  }

  private getResponseData(response: any): any {
    return response?.data ?? response?.reports ?? response;
  }

  private getArray(data: any): any[] {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.sprints)) {
      return data.sprints;
    }

    if (Array.isArray(data?.issues)) {
      return data.issues;
    }

    return [];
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

  getIssueKey(issue: ReportIssue): string {
    if (issue.key) return issue.key;

    if (this.report?.project?.key && issue.number != null) {
      return `${this.report.project.key}-${issue.number}`;
    }

    return `#${issue.number ?? issue.id}`;
  }

  getAssigneeName(issue: ReportIssue): string {
    return issue.users_issues_assignee_idTousers?.name || 'Unassigned';
  }

  loadSprintHistory(): void {
    if (!this.projectId) return;

    this.loadingHistory = true;
    this.historyError = '';

    this.http.get<any>(
      `${this.apiUrl}/projects/${this.projectId}/reports/sprints`
    ).subscribe({
      next: response => {
        const data = this.getResponseData(response);

        this.sprintHistory = this.getArray(data);

        this.loadingHistory = false;

        if (this.sprintHistory.length > 0) {
          this.selectedSprintId =
            this.getSprintId(this.sprintHistory[0]);

          this.loadSprintReport(this.selectedSprintId);
        } else {
          this.selectedSprintId = '';
          this.report = null;
        }

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Sprint History Error:', error);

        this.historyError =
          error.error?.message ||
          'Unable to load completed sprint history.';

        this.loadingHistory = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadActiveSprint(): void {
    if (!this.projectId) return;

    this.loadingActiveSprint = true;
    this.activeSprint = null;

    const currentProjectId = this.projectId;

    this.http.get<any>(
      `${this.apiUrl}/projects/${currentProjectId}/sprints`
    ).subscribe({
      next: response => {
        if (currentProjectId !== this.projectId) return;

        const data = this.getResponseData(response);
        const sprints: ActiveSprint[] = this.getArray(data);

        const active = sprints.find(
          sprint => sprint.state?.toUpperCase() === 'ACTIVE'
        );

        if (!active) {
          this.activeSprint = null;
          this.loadingActiveSprint = false;
          this.cdr.detectChanges();
          return;
        }

        this.activeSprint = active;

        // Fetch active sprint issue details separately.
        this.http.get<any>(
          `${this.apiUrl}/sprints/${active.id}/issues`
        ).subscribe({
          next: issueResponse => {
            if (currentProjectId !== this.projectId) return;

            const issueData = this.getResponseData(issueResponse);

            this.activeSprint = {
              ...active,
              issues: this.getArray(issueData)
            };

            this.loadingActiveSprint = false;
            this.cdr.detectChanges();
          },

          error: error => {
            console.error('Active Sprint Issues Error:', error);

            // Keep sprint overview even if issue details fail.
            this.activeSprint = {
              ...active,
              issues: []
            };

            this.loadingActiveSprint = false;
            this.cdr.detectChanges();
          }
        });
      },

      error: error => {
        console.error('Active Sprint Error:', error);

        this.activeSprint = null;
        this.loadingActiveSprint = false;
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

    const requestId = ++this.reportRequestId;

    this.loadingReport = true;
    this.reportError = '';
    this.report = null;

    this.http.get<any>(
      `${this.apiUrl}/sprints/${sprintId}/report`
    ).subscribe({
      next: response => {
        if (requestId !== this.reportRequestId) return;

        this.report = this.getResponseData(response);
        this.loadingReport = false;
        this.cdr.detectChanges();
      },

      error: error => {
        if (requestId !== this.reportRequestId) return;

        console.error('Sprint Report Error:', error);

        this.reportError =
          error.error?.message ||
          'Unable to load this sprint report.';

        this.loadingReport = false;
        this.cdr.detectChanges();
      }
    });
  }

  get completionPercentage(): number {
    return Number(this.report?.summary?.completionPercentage || 0);
  }

  get plannedStoryPoints(): number {
    return Number(this.report?.summary?.plannedStoryPoints || 0);
  }

  get completedStoryPoints(): number {
    return Number(this.report?.summary?.completedStoryPoints || 0);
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

  get activeIssues(): ReportIssue[] {
    return this.activeSprint?.issues || [];
  }

  get activeTotalIssues(): number {
    return Number(
      this.activeSprint?.issueCount ??
      this.activeIssues.length
    );
  }

  get activeTotalStoryPoints(): number {
    return Number(
      this.activeSprint?.totalStoryPoints ??
      this.activeIssues.reduce(
        (total, issue) => total + Number(issue.story_points || 0),
        0
      )
    );
  }

  get activeDoneCount(): number {
    return this.activeIssues.filter(
      issue => issue.status?.toUpperCase() === 'DONE'
    ).length;
  }

  get activeInProgressCount(): number {
    return this.activeIssues.filter(
      issue => issue.status?.toUpperCase() === 'IN_PROGRESS'
    ).length;
  }

  get activeTodoCount(): number {
    return this.activeIssues.filter(
      issue => !['DONE', 'IN_PROGRESS'].includes(
        issue.status?.toUpperCase() || ''
      )
    ).length;
  }

  get activeCompletionPercentage(): number {
    return this.activeTotalIssues > 0
      ? Math.round(
          (this.activeDoneCount / this.activeTotalIssues) * 100
        )
      : 0;
  }

  get activeDoneWidth(): number {
    return this.activeTotalIssues > 0
      ? (this.activeDoneCount / this.activeTotalIssues) * 100
      : 0;
  }

  get activeInProgressWidth(): number {
    return this.activeTotalIssues > 0
      ? (this.activeInProgressCount / this.activeTotalIssues) * 100
      : 0;
  }

  get activeTodoWidth(): number {
    return this.activeTotalIssues > 0
      ? (this.activeTodoCount / this.activeTotalIssues) * 100
      : 0;
  }

  getHistoryCompletion(item: SprintHistoryItem): number {
    return Number(
      item.completionPercentage ??
      item.summary?.completionPercentage ??
      0
    );
  }

  getHistoryIssueCount(item: SprintHistoryItem): number {
    return Number(
      item.totalIssues ?? item.summary?.totalIssues ?? 0
    );
  }

  getHistoryCompletedCount(item: SprintHistoryItem): number {
    return Number(
      item.completedIssues ?? item.summary?.completedIssues ?? 0
    );
  }

  getHistoryIncompleteCount(item: SprintHistoryItem): number {
    return Number(
      item.incompleteIssues ?? item.summary?.incompleteIssues ?? 0
    );
  }

  getHistoryPlannedPoints(item: SprintHistoryItem): number {
    return Number(
      item.plannedStoryPoints ??
      item.summary?.plannedStoryPoints ??
      0
    );
  }

  getHistoryCompletedPoints(item: SprintHistoryItem): number {
    return Number(
      item.completedStoryPoints ??
      item.summary?.completedStoryPoints ??
      0
    );
  }

  getHistoryCompletedDate(item: SprintHistoryItem): string | undefined {
    return item.completed_at ?? item.sprint?.completed_at;
  }

  getInitials(name?: string): string {
    if (!name || name === 'Unassigned') return 'UN';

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
      case 'CRITICAL':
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
  getSprintIdForTemplate(item: SprintHistoryItem): string {
  return this.getSprintId(item);
}

  refreshReports(): void {
    this.loadSprintHistory();
    this.loadActiveSprint();
  }
}

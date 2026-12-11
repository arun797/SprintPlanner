
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';


// Sprint History Model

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


// Sprint Summary Model

interface SprintSummary {

  totalIssues: number;
  completedIssues: number;
  incompleteIssues: number;
  plannedStoryPoints: number;
  completedStoryPoints: number;
  completionPercentage: number;

}


// Report Issue Model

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


// Sprint Report Model

interface SprintReport {

  sprint: {

    id: number | string;
    name: string;
    goal?: string;
    start_date?: string;
    end_date?: string;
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


@Component({

  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css'

})
export class ReportsComponent implements OnInit {

  // Dependency Injection

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  // Dynamic Project ID

  projectId =
    this.route.snapshot.paramMap.get('projectId') || '';

  private apiUrl = 'http://localhost:3000/api';

  // Component properties

  sprintHistory: SprintHistoryItem[] = [];

  selectedSprintId = '';

  report: SprintReport | null = null;

  loadingHistory = false;
  loadingReport = false;

  errorMessage = '';


  // Component Initialization

  ngOnInit(): void {

    if (!this.projectId) {

      this.errorMessage = 'Project ID not found';

      return;

    }

    this.loadSprintHistory();

  }


  // Extract API response

  private getResponseData(response: any): any {

    return response?.data ??
      response?.reports ??
      response;

  }


  // Get Sprint ID

  private getSprintId(item: SprintHistoryItem): string {

    return String(

      item.sprint?.id ??
      item.sprint_id ??
      item.id ??
      ''

    );

  }


  // Get Sprint Name

  getSprintName(item: SprintHistoryItem): string {

    return item.sprint?.name ??
      item.name ??
      `Sprint ${this.getSprintId(item)}`;

  }


  // Get Issue Key

  getIssueKey(issue: ReportIssue): string {

    if (issue.key) {

      return issue.key;

    }

    if (this.report?.project?.key &&
        issue.number != null) {

      return `${this.report.project.key}-${issue.number}`;

    }

    return `#${issue.number ?? issue.id}`;

  }


  // Get Assignee Name

  getAssigneeName(issue: ReportIssue): string {

    return issue.users_issues_assignee_idTousers?.name
      || 'Unassigned';

  }


  // Load Sprint History

  loadSprintHistory(): void {

    if (!this.projectId) return;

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
          this.selectedSprintId = '';

        }

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Sprint History Error:', error);

        this.errorMessage =

          error.error?.message ||
          error.error?.error ||
          'Unable to load sprint reports.';

        this.loadingHistory = false;

        this.cdr.detectChanges();

      }

    });

  }


  // Select Sprint

  onSprintChange(sprintId: string): void {

    this.selectedSprintId = sprintId;

    this.loadSprintReport(sprintId);

  }


  // Load Selected Sprint Report

  loadSprintReport(sprintId: string): void {

    if (!sprintId) return;

    this.loadingReport = true;
    this.errorMessage = '';
    this.report = null;

    this.http.get<SprintReport>(

      `${this.apiUrl}/sprints/${sprintId}/report`

    ).subscribe({

      next: (response) => {

        this.report = this.getResponseData(response);

        this.loadingReport = false;

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Sprint Report Error:', error);

        this.errorMessage =

          error.error?.message ||
          error.error?.error ||
          'Unable to load this sprint report.';

        this.loadingReport = false;

        this.cdr.detectChanges();

      }

    });

  }


  // Completion Percentage

  get completionPercentage(): number {

    return Number(
      this.report?.summary?.completionPercentage || 0
    );

  }


  // Planned Story Points

  get plannedStoryPoints(): number {

    return Number(
      this.report?.summary?.plannedStoryPoints || 0
    );

  }


  // Completed Story Points

  get completedStoryPoints(): number {

    return Number(
      this.report?.summary?.completedStoryPoints || 0
    );

  }


  // Incomplete Story Points

  get incompleteStoryPoints(): number {

    return Math.max(

      0,

      this.plannedStoryPoints -
      this.completedStoryPoints

    );

  }


  // Completed Issues

  get completedIssues(): ReportIssue[] {

    return this.report?.completedIssueList || [];

  }


  // Incomplete Issues

  get incompleteIssues(): ReportIssue[] {

    return this.report?.incompleteIssueList || [];

  }


  // Assignee Avatar Initials

  getInitials(name?: string): string {

    if (!name || name === 'Unassigned') {

      return 'UN';

    }

    return name

      .trim()
      .split(/\s+/)
      .map(part => part.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();

  }


  // Priority CSS Classes

  getPriorityClass(priority?: string): string {

    switch (priority?.toUpperCase()) {

      case 'CRITICAL':
        return 'priority-high';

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


  // Refresh Reports

  refreshReports(): void {

    this.loadSprintHistory();

  }

}

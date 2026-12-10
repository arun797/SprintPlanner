
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';

import { IssueService } from '../../services/issue';
import { SprintService } from '../../services/sprint';

import { Issue } from '../../models/issue';
import { Sprint } from '../../models/sprint';

@Component({
  selector: 'app-backlog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './backlog.html',
  styleUrl: './backlog.css'
})
export class Backlog implements OnInit {

  private issueService = inject(IssueService);
  private sprintService = inject(SprintService);
  private cdr = inject(ChangeDetectorRef);

  projectId = 1;

  issues: Issue[] = [];
  sprints: Sprint[] = [];

  selectedSprintIds: Record<string, string> = {};

  loading = false;
  sprintLoading = false;
  movingIssueId: string | null = null;

  errorMessage = '';
  sprintError = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadBacklog();
    this.loadSprints();
  }

  // Load Backlog Issues
  loadBacklog(): void {

    this.loading = true;
    this.errorMessage = '';

    this.issueService.getBacklogIssues(this.projectId)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: (response) => {
          this.issues = Array.isArray(response) ? response : [];
          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Backlog Error:', error);

          this.errorMessage =
            error.error?.message ||
            'Unable to load backlog issues';

          this.cdr.detectChanges();
        }

      });
  }

  // Load Planned and Active Sprints
  loadSprints(): void {

    this.sprintLoading = true;
    this.sprintError = '';

    this.sprintService.getSprints(this.projectId)
      .pipe(
        finalize(() => {
          this.sprintLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: (response) => {

          const allSprints = Array.isArray(response)
            ? response
            : [];

          this.sprints = allSprints.filter(sprint =>
            ['PLANNED', 'ACTIVE'].includes(
              String(sprint.state).toUpperCase()
            )
          );

          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Sprint Loading Error:', error);

          this.sprintError =
            error.error?.message ||
            'Unable to load sprints';

          this.cdr.detectChanges();
        }

      });
  }

  // Select Sprint
  onSprintChange(issueId: string, event: Event): void {

    const selectElement = event.target as HTMLSelectElement;

    this.selectedSprintIds[issueId] = selectElement.value;
  }

  // Move Backlog Issue to Sprint
  moveToSprint(issue: Issue): void {

    const sprintId = this.selectedSprintIds[String(issue.id)];

    if (!sprintId) {
      this.errorMessage = 'Please select a sprint first.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.movingIssueId = String(issue.id);

    this.issueService.moveIssueToSprint(
      String(issue.id),
      sprintId
    )
    .pipe(
      finalize(() => {
        this.movingIssueId = null;
        this.cdr.detectChanges();
      })
    )
    .subscribe({

      next: (response) => {

        console.log('Issue moved to Sprint:', response);

        this.successMessage =
          `"${issue.title}" moved to sprint successfully.`;

        delete this.selectedSprintIds[String(issue.id)];

        this.loadBacklog();
      },

      error: (error) => {

        console.error('Move to Sprint Error:', error);

        this.errorMessage =
          error.error?.message ||
          error.error?.error ||
          'Unable to move issue to sprint.';
      }

    });
  }

  // Refresh Backlog
  refreshBacklog(): void {
    this.successMessage = '';
    this.loadBacklog();
    this.loadSprints();
  }

}

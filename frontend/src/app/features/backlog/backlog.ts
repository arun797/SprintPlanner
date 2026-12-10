import {
  Component,
  OnInit,
  inject,
  signal,
  computed
} from '@angular/core';

import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { IssueService } from '../../services/issue';
import { SprintService } from '../../services/sprint';

import { Issue } from '../../models/issue';
import { Sprint } from '../../models/sprint';

import { CreateIssue } from '../issues/create-issue/create-issue';

@Component({
  selector: 'app-backlog',
  standalone: true,
  imports: [FormsModule, CreateIssue, RouterLink],
  templateUrl: './backlog.html',
  styleUrl: './backlog.css'
})
export class Backlog implements OnInit {

  private issueService = inject(IssueService);
  private sprintService = inject(SprintService);
  private route = inject(ActivatedRoute);

  projectId = '';

  // Issue signals

  issues = signal<Issue[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');

  // Sprint signals

  sprints = signal<Sprint[]>([]);
  sprintLoading = signal(false);
  sprintError = signal('');

  selectedSprintIds = signal<Record<string, string>>({});

  movingIssueId = signal<string | null>(null);

  successMessage = signal('');
  actionError = signal('');

  // Filter signals

  searchText = signal('');
  selectedPriority = signal('ALL');
  selectedType = signal('ALL');
  selectedAssignee = signal('ALL');

  isCreateFormVisible = signal(false);

  // Available sprint list

  availableSprints = computed(() =>
    this.sprints().filter(sprint =>
      sprint.state === 'PLANNED' ||
      sprint.state === 'ACTIVE'
    )
  );

  // Assignee list

  assignees = computed(() => {

    const members = new Map<string, string>();

    this.issues().forEach(issue => {

      if (issue.assignee) {
        members.set(
          issue.assignee.id,
          issue.assignee.name
        );
      }

    });

    return Array.from(members, ([id, name]) => ({
      id,
      name
    }));
  });

  // Search and filters

  filteredIssues = computed(() => {

    const search = this.searchText().toLowerCase().trim();
    const priority = this.selectedPriority();
    const type = this.selectedType();
    const assignee = this.selectedAssignee();

    return this.issues().filter(issue => {

      const matchesSearch =
        issue.title.toLowerCase().includes(search) ||
        issue.key.toLowerCase().includes(search);

      const matchesPriority =
        priority === 'ALL' ||
        issue.priority === priority;

      const matchesType =
        type === 'ALL' ||
        issue.type === type;

      const matchesAssignee =
        assignee === 'ALL' ||
        (assignee === 'UNASSIGNED'
          ? issue.assignee_id === null
          : issue.assignee_id === assignee);

      return (
        matchesSearch &&
        matchesPriority &&
        matchesType &&
        matchesAssignee
      );
    });
  });

  // Active sprint issues

  activeSprintIssues = computed(() =>
    this.filteredIssues().filter(
      issue => issue.sprint?.state === 'ACTIVE'
    )
  );

  // Planned sprint issues

  plannedSprintIssues = computed(() =>
    this.filteredIssues().filter(
      issue => issue.sprint?.state === 'PLANNED'
    )
  );

  // Backlog issues

  backlogIssues = computed(() =>
    this.filteredIssues().filter(
      issue => issue.sprint_id === null
    )
  );

  // Completed sprint issues

  completedSprintIssues = computed(() =>
    this.filteredIssues().filter(
      issue => issue.sprint?.state === 'COMPLETED'
    )
  );

  ngOnInit(): void {

    this.projectId =
      this.route.snapshot.paramMap.get('projectId') || '1';

    this.loadIssues();
    this.loadSprints();
  }

  // Load all issues

  loadIssues(): void {

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.issueService.getAllIssues(this.projectId)
      .pipe(
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({

        next: (data: Issue[]) => {
          this.issues.set(data);
        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to fetch issues'
          );
        }
      });
  }

  // Load project sprints

  loadSprints(): void {

    this.sprintLoading.set(true);
    this.sprintError.set('');

    this.sprintService.getSprints(this.projectId)
      .pipe(
        finalize(() => this.sprintLoading.set(false))
      )
      .subscribe({

        next: (data) => {
          this.sprints.set(data);
        },

        error: (error) => {

          this.sprintError.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to load sprints'
          );
        }
      });
  }

  // Select sprint for an issue

  onSprintChange(
    issueId: string,
    sprintId: string
  ): void {

    this.selectedSprintIds.update(current => ({
      ...current,
      [issueId]: sprintId
    }));
  }

  // Move issue to sprint

  moveToSprint(issue: Issue): void {

    if (this.movingIssueId() !== null) return;

    const sprintId = this.selectedSprintIds()[issue.id];

    this.actionError.set('');
    this.successMessage.set('');

    if (!sprintId) {

      this.actionError.set('Please select a sprint first.');
      return;
    }

    this.movingIssueId.set(issue.id);

    this.issueService.moveIssueToSprint(issue.id, sprintId)
      .pipe(
        finalize(() => this.movingIssueId.set(null))
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            `"${issue.title}" moved to sprint successfully.`
          );

          this.selectedSprintIds.update(current => {

            const updated = { ...current };

            delete updated[issue.id];

            return updated;
          });

          this.loadIssues();
          this.loadSprints();
        },

        error: (error) => {

          this.actionError.set(
            error.error?.error ||
            error.error?.message ||
            'Unable to move issue to sprint'
          );
        }
      });
  }

  // Return issue to backlog

  moveToBacklog(issue: Issue): void {

    if (this.movingIssueId() !== null) return;

    if (issue.sprint?.state === 'COMPLETED') return;

    const confirmed = window.confirm(
      `Move "${issue.title}" back to backlog?`
    );

    if (!confirmed) return;

    this.actionError.set('');
    this.successMessage.set('');

    this.movingIssueId.set(issue.id);

    this.issueService.moveIssueToBacklog(issue.id)
      .pipe(
        finalize(() => this.movingIssueId.set(null))
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            `"${issue.title}" moved to backlog successfully.`
          );

          this.loadIssues();
          this.loadSprints();
        },

        error: (error) => {

          this.actionError.set(
            error.error?.error ||
            error.error?.message ||
            'Unable to move issue to backlog'
          );
        }
      });
  }

  // Refresh page data

  refreshBacklog(): void {

    this.successMessage.set('');
    this.actionError.set('');

    this.loadIssues();
    this.loadSprints();
  }

  // Create issue form

  openCreateForm(): void {
    this.isCreateFormVisible.set(true);
  }

  closeCreateForm(): void {
    this.isCreateFormVisible.set(false);
  }

  onIssueCreated(): void {

    this.closeCreateForm();
    this.resetFilters();
    this.loadIssues();
  }

  // Reset filters

  resetFilters(): void {

    this.searchText.set('');
    this.selectedPriority.set('ALL');
    this.selectedType.set('ALL');
    this.selectedAssignee.set('ALL');
  }
}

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
import { MemberService } from '../../services/member.service';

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

  // Dependency Injection

  private issueService = inject(IssueService);
  private sprintService = inject(SprintService);
  private memberService = inject(MemberService);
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

  // Project Members

  assignees = signal<{ id: string; name: string }[]>([]);

  // Filter signals

  searchText = signal('');
  selectedPriority = signal('ALL');
  selectedType = signal('ALL');
  selectedAssignee = signal('ALL');

  isCreateFormVisible = signal(false);

  // Issue update and delete signals

  updatingIssueId = signal<string | null>(null);
  deletingIssueId = signal<string | null>(null);

  // Story point options

  storyPointOptions = [1, 2, 3, 5, 8, 13];

  // Available sprint list

  availableSprints = computed(() =>
    this.sprints().filter(sprint =>
      sprint.state === 'PLANNED' ||
      sprint.state === 'ACTIVE'
    )
  );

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

  // Backlog summary

  allBacklogItems = computed(() =>
    this.issues().filter(issue => issue.sprint_id === null)
  );

  totalStories = computed(() =>
    this.allBacklogItems().filter(
      issue => issue.type === 'STORY'
    ).length
  );

  totalTasks = computed(() =>
    this.allBacklogItems().filter(
      issue => issue.type === 'TASK'
    ).length
  );

  totalBugs = computed(() =>
    this.allBacklogItems().filter(
      issue => issue.type === 'BUG'
    ).length
  );

  totalStoryPoints = computed(() =>
    this.allBacklogItems().reduce(
      (total, issue) => total + (issue.story_points ?? 0),
      0
    )
  );

  // Individual sprint sections

  sprintSections = computed(() => {

    return this.availableSprints()
      .slice()
      .sort((a, b) =>
        Number(b.state === 'ACTIVE') -
        Number(a.state === 'ACTIVE')
      )
      .map(sprint => {

        const allIssues = this.issues().filter(
          issue => issue.sprint_id === sprint.id
        );

        const sprintIssues = this.filteredIssues().filter(
          issue => issue.sprint_id === sprint.id
        );

        return {
          sprint,
          issues: sprintIssues,
          issueCount: allIssues.length,
          storyPoints: allIssues.reduce(
            (total, issue) =>
              total + (issue.story_points ?? 0),
            0
          )
        };
      });
  });

  // Component Initialization

  ngOnInit(): void {

    this.projectId =
      this.route.snapshot.paramMap.get('projectId') || '';

    if (!this.projectId) {
      this.errorMessage.set('Project ID not found');
      return;
    }

    this.loadIssues();
    this.loadSprints();
    this.loadAssignees();
  }

  // Load project members

  loadAssignees(): void {

    this.memberService.getMembers(this.projectId)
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

          console.log('Project Members:', this.assignees());
        },

        error: (error: HttpErrorResponse) => {

          console.error('Failed to load members:', error);

          this.assignees.set([]);

          this.actionError.set(
            error.error?.message ||
            'Failed to load project members'
          );
        }

      });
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

        error: (error: HttpErrorResponse) => {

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

        error: (error: HttpErrorResponse) => {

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

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.error ||
            error.error?.message ||
            'Unable to move issue to backlog'
          );
        }

      });
  }

  // Update issue priority

  updatePriority(
    issue: Issue,
    priority: Issue['priority']
  ): void {

    if (this.updatingIssueId() !== null) return;

    this.updatingIssueId.set(issue.id);
    this.actionError.set('');
    this.successMessage.set('');

    this.issueService.updateIssue(issue.id, { priority })
      .pipe(
        finalize(() => this.updatingIssueId.set(null))
      )
      .subscribe({

        next: (updatedIssue) => {

          this.issues.update(issues =>
            issues.map(item =>
              item.id === updatedIssue.id
                ? updatedIssue
                : item
            )
          );

          this.successMessage.set(
            'Priority updated successfully.'
          );
        },

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to update priority'
          );

          this.loadIssues();
        }

      });
  }

  // Update story points

  updateStoryPoints(
    issue: Issue,
    points: number | null
  ): void {

    if (this.updatingIssueId() !== null) return;

    if (
      points !== null &&
      !this.storyPointOptions.includes(points)
    ) {
      this.actionError.set('Invalid story points');
      return;
    }

    this.updatingIssueId.set(issue.id);
    this.actionError.set('');
    this.successMessage.set('');

    this.issueService.updateIssue(issue.id, {
      story_points: points
    })
      .pipe(
        finalize(() => this.updatingIssueId.set(null))
      )
      .subscribe({

        next: (updatedIssue) => {

          this.issues.update(issues =>
            issues.map(item =>
              item.id === updatedIssue.id
                ? updatedIssue
                : item
            )
          );

          this.successMessage.set(
            'Story points updated successfully.'
          );
        },

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to update story points'
          );

          this.loadIssues();
        }

      });
  }

  // Delete issue

  deleteIssue(issue: Issue): void {

    if (this.deletingIssueId() !== null) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${issue.key}?`
    );

    if (!confirmed) return;

    this.deletingIssueId.set(issue.id);
    this.actionError.set('');
    this.successMessage.set('');

    this.issueService.deleteIssue(issue.id)
      .pipe(
        finalize(() => this.deletingIssueId.set(null))
      )
      .subscribe({

        next: () => {

          this.issues.update(issues =>
            issues.filter(item => item.id !== issue.id)
          );

          this.successMessage.set(
            `${issue.key} deleted successfully.`
          );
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

  // Refresh page data

  refreshBacklog(): void {

    if (!this.projectId) return;

    this.successMessage.set('');
    this.actionError.set('');

    this.loadIssues();
    this.loadSprints();
    this.loadAssignees();
  }

  // Create issue form

  openCreateForm(): void {

    if (!this.projectId) return;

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
  }

  // Reset filters

  resetFilters(): void {

    this.searchText.set('');
    this.selectedPriority.set('ALL');
    this.selectedType.set('ALL');
    this.selectedAssignee.set('ALL');
  }
}

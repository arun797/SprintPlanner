import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import {
  Issue,
  CreateIssuePayload,
  UpdateIssuePayload
} from '../models/issue';

@Injectable({
  providedIn: 'root'
})
export class IssueService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api';

  // Get all project issues
  getAllIssues(projectId: string): Observable<Issue[]> {
    return this.http.get<Issue[]>(
      `${this.apiUrl}/projects/${projectId}/issues`
    );
  }

  // Get individual issue
  getIssueById(issueId: string): Observable<Issue> {
    return this.http.get<Issue>(
      `${this.apiUrl}/issues/${issueId}`
    );
  }

  // Get backlog issues
  getBacklog(projectId: string): Observable<Issue[]> {
    return this.http.get<Issue[]>(
      `${this.apiUrl}/projects/${projectId}/issues?sprintId=null`
    );
  }

  // Compatibility with Intern C's backlog
  getBacklogIssues(
    projectId: string | number
  ): Observable<Issue[]> {

    return this.getBacklog(String(projectId)).pipe(
      map(issues =>
        issues.map(issue => ({
          ...issue,
          users_issues_assignee_idTousers: issue.assignee
        }))
      )
    );
  }

  // Create issue
  createIssue(
    projectId: string,
    payload: CreateIssuePayload
  ): Observable<Issue> {

    return this.http.post<Issue>(
      `${this.apiUrl}/projects/${projectId}/issues`,
      payload
    );
  }

  // Update issue
  updateIssue(
    issueId: string,
    payload: UpdateIssuePayload
  ): Observable<Issue> {

    return this.http.patch<Issue>(
      `${this.apiUrl}/issues/${issueId}`,
      payload
    );
  }

  // Delete issue
  deleteIssue(
    issueId: string
  ): Observable<{ message: string }> {

    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/issues/${issueId}`
    );
  }

  // Move issue from backlog to sprint
  moveIssueToSprint(
    issueId: string,
    sprintId: string
  ): Observable<Issue> {

    return this.updateIssue(issueId, {
      sprint_id: sprintId
    });
  }

  // Move issue from sprint to backlog
  moveIssueToBacklog(
    issueId: string
  ): Observable<Issue> {

    return this.updateIssue(issueId, {
      sprint_id: null
    });
  }

  // Update issue status from Kanban board
  updateIssueStatus(
    issueId: string,
    status: Issue['status']
  ): Observable<{ message: string; data: Issue }> {

    return this.http.patch<{
      message: string;
      data: Issue;
    }>(
      `${this.apiUrl}/issues/${issueId}/status`,
      { status }
    );
  }
}
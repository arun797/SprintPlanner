
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Issue } from '../models/issue';

@Injectable({
  providedIn: 'root'
})
export class IssueService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api/issues';

  getBacklogIssues(projectId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(
      `${this.apiUrl}/projects/${projectId}/backlog`
    );
  }

  moveIssueToSprint(issueId: string, sprintId: string): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/${issueId}/sprint`,
      { sprint_id: sprintId }
    );
  }

  moveIssueToBacklog(issueId: string): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/${issueId}/backlog`,
      {}
    );
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Issue,CreateIssuePayload,UpdateIssuePayload } from '../models/issue';
@Injectable({
  providedIn: 'root'
})
export class IssueService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';
  getAllIssues(projectId: string): Observable<Issue[]> {
    return this.http.get<Issue[]>(
      `${this.apiUrl}/projects/${projectId}/issues`
    );
  }
  getIssueById(issueId: string): Observable<Issue> {
    return this.http.get<Issue>(
      `${this.apiUrl}/issues/${issueId}`
    );
  }
  getBacklog(projectId: string): Observable<Issue[]> {
    return this.http.get<Issue[]>(
      `${this.apiUrl}/projects/${projectId}/issues?sprintId=null`
    );
  }
  createIssue(projectId:string,payload:CreateIssuePayload):Observable<Issue>{
    return this.http.post<Issue>(
        `${this.apiUrl}/projects/${projectId}/issues`,payload
    )
  }
  updateIssue(issueId:string,payload:UpdateIssuePayload):Observable<Issue>{
    return this.http.patch<Issue>(
        `${this.apiUrl}/issues/${issueId}`,payload
    )
  }
  deleteIssue(
  issueId: string
): Observable<{ message: string }> {

  return this.http.delete<{ message: string }>(
    `${this.apiUrl}/issues/${issueId}`
  );
}
}
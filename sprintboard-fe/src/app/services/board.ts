
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BoardService {

  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api';

  getActiveSprintBoard(projectId: number): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/projects/${projectId}/board`
    );
  }

  updateIssueStatus(
    issueId: string,
    status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  ): Observable<any> {
    return this.http.patch<any>(
      `${this.apiUrl}/issues/${issueId}/status`,
      { status }
    );
  }
}

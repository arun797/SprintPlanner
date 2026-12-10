import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api';

  // Get individual sprint report
  getSprintReport(
    sprintId: string
  ): Observable<any> {

    return this.http.get<any>(
      `${this.apiUrl}/sprints/${sprintId}/report`
    );
  }

  // Get completed sprint history
  getCompletedSprintHistory(
    projectId: number | string
  ): Observable<any> {

    return this.http.get<any>(
      `${this.apiUrl}/projects/${projectId}/reports/sprints`
    );
  }
}
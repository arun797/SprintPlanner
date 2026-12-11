import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DashboardSummary {
  totalProjects: number;
  myIssues: number;
  teamMembers: number;
}

interface DashboardResponse {
  success: boolean;
  data: DashboardSummary;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private http = inject(HttpClient);

  private apiUrl =
    'http://localhost:3000/api/dashboard';

  getSummary(): Observable<DashboardResponse> {

    return this.http.get<DashboardResponse>(
      `${this.apiUrl}/summary`
    );

  }
}
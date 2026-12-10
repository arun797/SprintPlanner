
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Sprint } from '../models/sprint';

export interface CreateSprint {
  name: string;
  goal: string;
  start_date: string;
  end_date: string;
}

@Injectable({
  providedIn: 'root'
})
export class SprintService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api';

  // GET all project sprints
  getSprints(projectId: number): Observable<Sprint[]> {
    return this.http.get<Sprint[]>(
      `${this.apiUrl}/projects/${projectId}/sprints`
    );
  }

  // POST create new sprint
  createSprint(
    projectId: number,
    sprint: CreateSprint
  ): Observable<Sprint> {
    return this.http.post<Sprint>(
      `${this.apiUrl}/projects/${projectId}/sprints`,
      sprint
    );
  }

  // PATCH update sprint
  updateSprint(
    id: string,
    sprint: CreateSprint
  ): Observable<Sprint> {
    return this.http.patch<Sprint>(
      `${this.apiUrl}/sprints/${id}`,
      sprint
    );
  }

  // DELETE sprint
  deleteSprint(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/sprints/${id}`
    );
  }

  // Start sprint
  startSprint(id: string): Observable<Sprint> {
    return this.http.post<Sprint>(
      `${this.apiUrl}/sprints/${id}/start`,
      {}
    );
  }

  // Complete sprint
  completeSprint(id: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/sprints/${id}/complete`,
      {}
    );
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Sprint } from '../models/sprint';

export interface CreateSprint {
  name: string;
  goal: string;
  start_date: string;
  end_date: string;
}

interface SprintResponse {
  message: string;
  data: Sprint;
}

@Injectable({
  providedIn: 'root'
})
export class SprintService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api';

  // Get all project sprints
  getSprints(projectId: number | string): Observable<Sprint[]> {
    return this.http.get<Sprint[]>(
      `${this.apiUrl}/projects/${projectId}/sprints`
    );
  }

  // Create sprint
  createSprint(
    projectId: number | string,
    sprint: CreateSprint
  ): Observable<Sprint> {

    return this.http.post<SprintResponse>(
      `${this.apiUrl}/projects/${projectId}/sprints`,
      sprint
    ).pipe(
      map(response => response.data)
    );
  }

  // Update sprint
  updateSprint(
    id: string,
    sprint: Partial<CreateSprint>
  ): Observable<Sprint> {

    return this.http.patch<SprintResponse>(
      `${this.apiUrl}/sprints/${id}`,
      sprint
    ).pipe(
      map(response => response.data)
    );
  }

  // Delete sprint
  deleteSprint(id: string): Observable<void> {

    return this.http.delete<SprintResponse>(
      `${this.apiUrl}/sprints/${id}`
    ).pipe(
      map(() => undefined)
    );
  }

  // Start sprint
  startSprint(id: string): Observable<Sprint> {

    return this.http.post<SprintResponse>(
      `${this.apiUrl}/sprints/${id}/start`,
      {}
    ).pipe(
      map(response => response.data)
    );
  }

  // Complete sprint
  completeSprint(id: string): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/sprints/${id}/complete`,
      {}
    );
  }

  // Get sprint details
  getSprintById(id: string): Observable<Sprint> {

    return this.http.get<Sprint>(
      `${this.apiUrl}/sprints/${id}`
    );
  }

  // Get user's sprints
  getMySprints(): Observable<Sprint[]> {

    return this.http.get<Sprint[]>(
      `${this.apiUrl}/my-sprints`
    );
  }
}
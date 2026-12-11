import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private apiUrl = 'http://localhost:3000/api/projects';

  constructor(private http: HttpClient) {}

  // GET ALL PROJECTS
  getProjects(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // CREATE PROJECT
  createProject(project: any): Observable<any> {
    return this.http.post(this.apiUrl, project);
  }

  // GET PROJECT BY ID
  getProjectById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // UPDATE PROJECT
  updateProject(id: string, project: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, project);
  }

  // DELETE PROJECT
  deleteProject(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
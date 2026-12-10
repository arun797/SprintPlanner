import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private apiUrl = 'http://localhost:5000/api/projects';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // GET ALL PROJECTS
  getProjects(): Observable<any> {
    return this.http.get(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  // CREATE PROJECT
  createProject(project: any): Observable<any> {
    return this.http.post(this.apiUrl, project, {
      headers: this.getHeaders()
    });
  }

  // GET PROJECT BY ID
  getProjectById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  // UPDATE PROJECT
  updateProject(id: string, project: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, project, {
      headers: this.getHeaders()
    });
  }

  // DELETE PROJECT
  deleteProject(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }
}

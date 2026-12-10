
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MemberService {

  private apiUrl = 'http://localhost:5000/api/projects';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Get project members
  getMembers(projectId: string): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/${projectId}/members`,
      { headers: this.getHeaders() }
    );
  }

  // Add member to project
  addMember(projectId: string, userId: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/${projectId}/members`,
      { userId },
      { headers: this.getHeaders() }
    );
  }

  // Remove member from project
  removeMember(projectId: string, userId: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${projectId}/members/${userId}`,
      { headers: this.getHeaders() }
    );
  }
}


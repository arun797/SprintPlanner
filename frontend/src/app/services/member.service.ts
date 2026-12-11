import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MemberService {

  private apiUrl = 'http://localhost:3000/api/projects';

  constructor(private http: HttpClient) {}

  // GET PROJECT MEMBERS
  getMembers(projectId: string): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/${projectId}/members`
    );
  }

  // ADD MEMBER TO PROJECT
  addMember(projectId: string, email: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/${projectId}/members`,
      { email }
    );
  }

  // REMOVE MEMBER FROM PROJECT
  removeMember(projectId: string, userId: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${projectId}/members/${userId}`
    );
  }
}
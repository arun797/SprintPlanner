
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api';

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // PROFILE
  getProfile(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/settings/profile`,
      { headers: this.getHeaders() }
    );
  }

  updateProfile(data: any): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/settings/profile`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // PASSWORD
  changePassword(data: any): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/settings/password`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // NOTIFICATIONS
  getNotifications(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/settings/notifications`,
      { headers: this.getHeaders() }
    );
  }

  updateNotifications(data: any): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/settings/notifications`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // PROJECT SETTINGS
  getProjectSettings(projectId: string): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/settings/projects/${projectId}`,
      { headers: this.getHeaders() }
    );
  }

  updateProjectSettings(projectId: string, data: any): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/settings/projects/${projectId}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // APPLICATION SETTINGS
  getApplicationSettings(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/settings/application`,
      { headers: this.getHeaders() }
    );
  }

  updateApplicationSettings(data: any): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/settings/application`,
      data,
      { headers: this.getHeaders() }
    );
  }
}

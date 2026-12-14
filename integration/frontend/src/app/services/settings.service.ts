
import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {

  private http = inject(HttpClient);

  private readonly API_URL = 'http://localhost:5000/api/settings';

  // =====================================
  // COMMON HTTP HEADERS
  // =====================================

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  private get options() {
    return {
      headers: this.getHeaders()
    };
  }

  // =====================================
  // 1. ACCOUNT - PROFILE
  // =====================================

  getProfile(): Observable<any> {
    return this.http.get(
      `${this.API_URL}/profile`,
      this.options
    );
  }

  updateProfile(data: {
    name?: string;
    avatar_color?: string | null;
  }): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/profile`,
      data,
      this.options
    );
  }

  // =====================================
  // 2. ACCOUNT - SECURITY
  // =====================================

  changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/password`,
      data,
      this.options
    );
  }

  // =====================================
  // 3. ACCOUNT - NOTIFICATIONS
  // =====================================

  getNotifications(): Observable<any> {
    return this.http.get(
      `${this.API_URL}/notifications`,
      this.options
    );
  }

  updateNotifications(data: {
    email_notifications?: boolean;
    in_app_notifications?: boolean;
    sprint_updates?: boolean;
    issue_updates?: boolean;
    comment_updates?: boolean;
  }): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/notifications`,
      data,
      this.options
    );
  }

  // =====================================
  // 4. ACCOUNT - APPEARANCE
  // =====================================

  getAppearance(): Observable<any> {
    return this.http.get(
      `${this.API_URL}/appearance`,
      this.options
    );
  }

  updateAppearance(data: {
    theme?: 'LIGHT' | 'DARK' | 'SYSTEM';
    compact_mode?: boolean;
  }): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/appearance`,
      data,
      this.options
    );
  }

  // =====================================
  // 5. PROJECT ADMIN - PROJECT DETAILS
  // =====================================

  getProjectSettings(projectId: string | number): Observable<any> {
    return this.http.get(
      `${this.API_URL}/projects/${projectId}`,
      this.options
    );
  }

  updateProjectSettings(
    projectId: string | number,
    data: {
      name?: string;
      key?: string;
      description?: string | null;
    }
  ): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/projects/${projectId}`,
      data,
      this.options
    );
  }

  // =====================================
  // 6. PROJECT ADMIN - PROJECT MEMBERS
  // =====================================

  getProjectMembers(projectId: string | number): Observable<any> {
    return this.http.get(
      `${this.API_URL}/projects/${projectId}/members`,
      this.options
    );
  }

  addProjectMember(
    projectId: string | number,
    data: {
      email: string;
      role: 'ADMIN' | 'MEMBER';
    }
  ): Observable<any> {
    return this.http.post(
      `${this.API_URL}/projects/${projectId}/members`,
      data,
      this.options
    );
  }

  updateProjectMember(
    projectId: string | number,
    userId: string | number,
    data: {
      role: 'ADMIN' | 'MEMBER';
    }
  ): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/projects/${projectId}/members/${userId}`,
      data,
      this.options
    );
  }

  removeProjectMember(
    projectId: string | number,
    userId: string | number
  ): Observable<any> {
    return this.http.delete(
      `${this.API_URL}/projects/${projectId}/members/${userId}`,
      this.options
    );
  }

  // =====================================
  // 7. PROJECT ADMIN - PROJECT PERMISSIONS
  // =====================================

  getProjectPermissions(projectId: string | number): Observable<any> {
    return this.http.get(
      `${this.API_URL}/projects/${projectId}/permissions`,
      this.options
    );
  }

  updateProjectPermissions(
    projectId: string | number,
    data: {
      allow_member_issue_creation?: boolean;
      allow_member_issue_movement?: boolean;
      allow_member_comments?: boolean;
    }
  ): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/projects/${projectId}/permissions`,
      data,
      this.options
    );
  }

  // =====================================
  // 8. GLOBAL - APPLICATION DETAILS
  // =====================================

  getApplicationSettings(): Observable<any> {
    return this.http.get(
      `${this.API_URL}/global/application`,
      this.options
    );
  }

  updateApplicationSettings(data: {
    app_name?: string;
    app_description?: string;
    support_email?: string;
  }): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/global/application`,
      data,
      this.options
    );
  }

  // =====================================
  // 9. GLOBAL - USER MANAGEMENT
  // =====================================

  getGlobalUsers(): Observable<any> {
    return this.http.get(
      `${this.API_URL}/global/users`,
      this.options
    );
  }

  updateGlobalUser(
    userId: string | number,
    data: {
      name?: string;
      role?: 'ADMIN' | 'USER';
    }
  ): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/global/users/${userId}`,
      data,
      this.options
    );
  }

  // =====================================
  // 10. GLOBAL - GLOBAL PERMISSIONS
  // =====================================

  getGlobalPermissions(): Observable<any> {
    return this.http.get(
      `${this.API_URL}/global/permissions`,
      this.options
    );
  }

  updateGlobalPermissions(data: {
    allow_user_signup?: boolean;
    allow_project_creation?: boolean;
  }): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/global/permissions`,
      data,
      this.options
    );
  }

  // =====================================
  // 11. GLOBAL - SYSTEM CONFIGURATION
  // =====================================

  getSystemConfiguration(): Observable<any> {
    return this.http.get(
      `${this.API_URL}/global/system`,
      this.options
    );
  }

  updateSystemConfiguration(data: {
    session_timeout_minutes?: number;
    max_attachment_size_mb?: number;
  }): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/global/system`,
      data,
      this.options
    );
  }

  // =====================================
  // 12. GLOBAL - MAINTENANCE MODE
  // =====================================

  updateMaintenanceMode(enabled: boolean): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/global/maintenance`,
      { maintenance_mode: enabled },
      this.options
    );
  }
}

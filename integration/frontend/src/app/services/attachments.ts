import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Attachment } from '../models/attachment';

@Injectable({
  providedIn: 'root'
})
export class AttachmentService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  getAttachments(issueId: string): Observable<Attachment[]> {
    return this.http.get<Attachment[]>(
      `${this.apiUrl}/issues/${issueId}/attachments`
    );
  }

  uploadAttachment(issueId: string, file: File): Observable<Attachment> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<Attachment>(
      `${this.apiUrl}/issues/${issueId}/attachments`,
      formData
    );
  }

  downloadAttachment(attachmentId: string): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/attachments/${attachmentId}/download`,
      { responseType: 'blob' }
    );
  }

  deleteAttachment(attachmentId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/attachments/${attachmentId}`
    );
  }

  getCurrentUser(): Observable<{
    success: boolean;
    data: { id: string; name: string };
  }> {
    return this.http.get<{
      success: boolean;
      data: { id: string; name: string };
    }>(`${this.apiUrl}/auth/me`);
  }
}
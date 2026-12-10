import { Injectable, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';

import {
  IssueComment,
  CreateCommentPayload
} from '../models/comment';

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api';

  // GET ALL COMMENTS

  getComments(issueId: string): Observable<IssueComment[]> {

    return this.http.get<IssueComment[]>(
      `${this.apiUrl}/issues/${issueId}/comments`
    );

  }

  // CREATE COMMENT

  createComment(
    issueId: string,
    payload: CreateCommentPayload
  ): Observable<unknown> {

    return this.http.post(
      `${this.apiUrl}/issues/${issueId}/comments`,
      payload
    );

  }

  // UPDATE COMMENT

  updateComment(
    commentId: string,
    payload: CreateCommentPayload
  ): Observable<unknown> {

    return this.http.patch(
      `${this.apiUrl}/comments/${commentId}`,
      payload
    );

  }

  // DELETE COMMENT

  deleteComment(
    commentId: string
  ): Observable<{ message: string }> {

    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/comments/${commentId}`
    );

  }

  // GET CURRENT LOGGED-IN USER

  getCurrentUser(): Observable<{
    success: boolean;
    data: {
      id: string;
      name: string;
      email: string;
    };
  }> {

    return this.http.get<{
      success: boolean;
      data: {
        id: string;
        name: string;
        email: string;
      };
    }>(`${this.apiUrl}/auth/me`);

  }

}
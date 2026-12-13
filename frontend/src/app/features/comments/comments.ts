import {
  Component,
  OnInit,
  inject,
  input,
  signal
} from '@angular/core';

import { DatePipe } from '@angular/common';

import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';

import { CommentService } from '../../services/comment';

import { IssueComment } from '../../models/comment';

@Component({
  selector: 'app-comments',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './comments.html',
  styleUrl: './comments.css'
})
export class Comments implements OnInit {

  private commentService = inject(CommentService);

  private fb = inject(FormBuilder);

  // Receive issue ID from parent component

  issueId = input.required<string>();

  // Comment Signals

  comments = signal<IssueComment[]>([]);

  isLoading = signal(false);

  isSubmitting = signal(false);

  errorMessage = signal('');

  submitError = signal('');

  // Authorization Signals

  currentUserId = signal<string | null>(null);

  // Edit and Delete Signals

  editingCommentId = signal<string | null>(null);

  isUpdating = signal(false);

  deletingCommentId = signal<string | null>(null);

  actionError = signal('');

  // Add Comment Reactive Form

  commentForm = this.fb.nonNullable.group({

    body: ['', Validators.required]

  });

  // Edit Comment Reactive Form

  editCommentForm = this.fb.nonNullable.group({

    body: ['', Validators.required]

  });

  // Lifecycle Hook

  ngOnInit(): void {

    this.loadComments();

    this.loadCurrentUser();

  }

  // GET CURRENT LOGGED-IN USER

  loadCurrentUser(): void {

  this.currentUserId.set(null);

  this.commentService.getCurrentUser().subscribe({

    next: (response) => {

      const userId = response.data?.id;

      this.currentUserId.set(
        userId != null ? String(userId) : null
      );

      console.log('Logged-in User:', response.data.name);
      console.log('Current User ID:', this.currentUserId());

    },

    error: (error: HttpErrorResponse) => {

      console.error('Failed to fetch current user:', error);

      this.currentUserId.set(null);

      this.actionError.set(
        'Unable to verify comment ownership'
      );

    }

  });

}

  // CHECK COMMENT OWNERSHIP
isCommentOwner(comment: IssueComment): boolean {

  const currentUserId = this.currentUserId();

  if (currentUserId == null || comment.author_id == null) {
    return false;
  }

  return String(comment.author_id) === String(currentUserId);

}
 

  // GET ALL COMMENTS

  loadComments(): void {

    this.isLoading.set(true);

    this.errorMessage.set('');

    this.commentService.getComments(this.issueId())
      .subscribe({

        next: (data: IssueComment[]) => {

          this.comments.set(data);

          this.isLoading.set(false);

          console.log('Comments:', data);

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to fetch comments'
          );

          this.isLoading.set(false);

        }

      });

  }

  // ADD COMMENT

  addComment(): void {

    if (
      this.commentForm.invalid ||
      this.isSubmitting()
    ) {

      this.commentForm.markAllAsTouched();

      return;

    }

    const body =
      this.commentForm.getRawValue().body.trim();

    if (!body) {

      this.submitError.set(
        'Comment cannot be empty'
      );

      return;

    }

    this.isSubmitting.set(true);

    this.submitError.set('');

    this.commentService.createComment(
      this.issueId(),
      { body }
    ).subscribe({

      next: (data) => {

        console.log('Comment Created:', data);

        this.commentForm.reset();

        this.isSubmitting.set(false);

        this.loadComments();

      },

      error: (error: HttpErrorResponse) => {

        this.submitError.set(
          error.error?.error ||
          error.error?.message ||
          'Failed to add comment'
        );

        this.isSubmitting.set(false);

      }

    });

  }

  // OPEN EDIT COMMENT FORM

  openEditComment(comment: IssueComment): void {

    if (
      !this.isCommentOwner(comment) ||
      this.isUpdating() ||
      this.deletingCommentId() !== null
    ) {

      return;

    }

    this.actionError.set('');

    this.editingCommentId.set(comment.id);

    this.editCommentForm.patchValue({

      body: comment.body

    });

  }

  // CANCEL EDIT COMMENT

  cancelEditComment(): void {

    if (this.isUpdating()) {

      return;

    }

    this.editingCommentId.set(null);

    this.editCommentForm.reset();

    this.actionError.set('');

  }

  // UPDATE COMMENT

  updateComment(): void {

    const commentId = this.editingCommentId();

    if (
      !commentId ||
      this.editCommentForm.invalid ||
      this.isUpdating() ||
      this.deletingCommentId() !== null
    ) {

      return;

    }

    const comment = this.comments().find(
      item => item.id === commentId
    );

    if (!comment || !this.isCommentOwner(comment)) {

      this.actionError.set(
        'You can only edit your own comments'
      );

      return;

    }

    const body =
      this.editCommentForm.getRawValue().body.trim();

    if (!body) {

      this.actionError.set(
        'Comment cannot be empty'
      );

      return;

    }

    this.isUpdating.set(true);

    this.actionError.set('');

    this.commentService.updateComment(
      commentId,
      { body }
    ).subscribe({

      next: (data) => {

        console.log('Comment Updated:', data);

        this.isUpdating.set(false);

        this.editingCommentId.set(null);

        this.editCommentForm.reset();

        this.loadComments();

      },

      error: (error: HttpErrorResponse) => {

        this.actionError.set(
          error.error?.error ||
          error.error?.message ||
          'Failed to update comment'
        );

        this.isUpdating.set(false);

      }

    });

  }

  // DELETE COMMENT

  deleteComment(comment: IssueComment): void {

    if (
      !this.isCommentOwner(comment) ||
      this.deletingCommentId() !== null ||
      this.isUpdating()
    ) {

      return;

    }

    const confirmed = confirm(
      'Are you sure you want to delete this comment?'
    );

    if (!confirmed) {

      return;

    }

    this.deletingCommentId.set(comment.id);

    this.actionError.set('');

    this.commentService.deleteComment(comment.id)
      .subscribe({

        next: (response) => {

          console.log(response.message);

          this.deletingCommentId.set(null);

          if (this.editingCommentId() === comment.id) {

            this.cancelEditComment();

          }

          this.loadComments();

        },

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to delete comment'
          );

          this.deletingCommentId.set(null);

        }

      });

  }

  // GENERATE AVATAR INITIALS

  getInitials(name: string): string {

    return name.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase();

  }

}
import {
  Component,
  OnInit,
  inject,
  input,
  signal
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { AttachmentService } from '../../services/attachments';
import { Attachment } from '../../models/attachment';

@Component({
  selector: 'app-attachments',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './attachments.html',
  styleUrl: './attachments.css'
})
export class Attachments implements OnInit {
  private attachmentService = inject(AttachmentService);

  issueId = input.required<string>();

  attachments = signal<Attachment[]>([]);
  currentUserId = signal<string | null>(null);
  isLoading = signal(false);
  isUploading = signal(false);
  isDragging = signal(false);
  downloadingId = signal<string | null>(null);
  deletingId = signal<string | null>(null);
  errorMessage = signal('');
  successMessage = signal('');

  private allowedTypes = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  ngOnInit(): void {
    this.loadAttachments();
    this.loadCurrentUser();
  }

  loadCurrentUser(): void {
    this.attachmentService.getCurrentUser().subscribe({
      next: (response) => {
        this.currentUserId.set(String(response.data.id));
      },
      error: () => {
        this.currentUserId.set(null);
      }
    });
  }

  loadAttachments(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.attachmentService.getAttachments(this.issueId())
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (data) => {
          this.attachments.set(data);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to load attachments'
          );
        }
      });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.uploadFile(file);
    }

    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);

    const files = event.dataTransfer?.files;

    if (files && files.length > 1) {
      this.successMessage.set('');
      this.errorMessage.set('Upload one file at a time');
      return;
    }

    const file = files?.[0];

    if (file) {
      this.uploadFile(file);
    }
  }

  uploadFile(file: File): void {
    if (this.isUploading()) return;

    this.errorMessage.set('');
    this.successMessage.set('');

    if (!this.allowedTypes.includes(file.type)) {
      this.errorMessage.set(
        'Only PDF, PNG, JPG and DOCX files are allowed'
      );
      return;
    }

    if (file.size === 0) {
      this.errorMessage.set('Empty files are not allowed');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage.set('File size must not exceed 5 MB');
      return;
    }

    this.isUploading.set(true);

    this.attachmentService.uploadAttachment(this.issueId(), file)
      .pipe(finalize(() => this.isUploading.set(false)))
      .subscribe({
        next: (attachment) => {
          this.attachments.update(items => [attachment, ...items]);
          this.successMessage.set('Attachment uploaded successfully');
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to upload attachment'
          );
        }
      });
  }

  downloadAttachment(attachment: Attachment): void {
    if (this.downloadingId()) return;

    this.errorMessage.set('');
    this.successMessage.set('');
    this.downloadingId.set(attachment.id);

    this.attachmentService.downloadAttachment(attachment.id)
      .pipe(finalize(() => this.downloadingId.set(null)))
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');

          link.href = url;
          link.download = attachment.file_name;

          document.body.appendChild(link);
          link.click();
          link.remove();

          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        error: () => {
          this.errorMessage.set('Failed to download attachment');
        }
      });
  }

  isOwner(attachment: Attachment): boolean {
    return this.currentUserId() !== null &&
      String(attachment.uploaded_by) === this.currentUserId();
  }

  deleteAttachment(attachment: Attachment): void {
    if (!this.isOwner(attachment) || this.deletingId()) return;

    const confirmed = window.confirm(
      `Delete "${attachment.file_name}"?`
    );

    if (!confirmed) return;

    this.errorMessage.set('');
    this.successMessage.set('');
    this.deletingId.set(attachment.id);

    this.attachmentService.deleteAttachment(attachment.id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: () => {
          this.attachments.update(items =>
            items.filter(item => item.id !== attachment.id)
          );
          this.successMessage.set('Attachment deleted successfully');
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to delete attachment'
          );
        }
      });
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
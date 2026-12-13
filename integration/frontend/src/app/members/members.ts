import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MemberService } from '../services/member.service';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './members.html',
  styleUrl: './members.css'
})
export class Members implements OnInit {

  private memberService = inject(MemberService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  projectId = '';
  email = '';
  members: any[] = [];

  message = '';
  error = '';
  isLoading = false;

  ngOnInit(): void {

    this.projectId =
      this.route.snapshot.paramMap.get('projectId') || '';

    if (this.projectId) {
      this.loadMembers();
    } else {
      this.error = 'Please select a project first.';
    }
  }

  // GET ALL MEMBERS
  loadMembers(): void {

    this.isLoading = true;

    this.memberService.getMembers(
      this.projectId
    ).subscribe({

      next: (response) => {

        this.members = response.data || [];
        this.error = '';
        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (err) => {

        this.error =
          err.error?.message ||
          'Unable to load members.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ADD MEMBER
  addMember(): void {

    this.error = '';
    this.message = '';

    if (!this.projectId) {
      this.error = 'Project ID not found.';
      return;
    }

    if (!this.email.trim()) {
      this.error = 'Please enter member email.';
      return;
    }

    this.memberService.addMember(
      this.projectId,
      this.email.trim().toLowerCase()
    ).subscribe({

      next: (response) => {

        this.message =
          response.message ||
          'Member added successfully.';

        this.email = '';
        this.error = '';

        this.loadMembers();
        this.cdr.detectChanges();
      },

      error: (err) => {

        this.error =
          err.error?.message ||
          'Unable to add member.';

        this.cdr.detectChanges();
      }
    });
  }

  // REMOVE MEMBER
  removeMember(userId: string): void {

    this.error = '';
    this.message = '';

    if (!this.projectId) return;

    if (!confirm(
      'Are you sure you want to remove this member?'
    )) {
      return;
    }

    this.memberService.removeMember(
      this.projectId,
      userId
    ).subscribe({

      next: (response) => {

        this.message =
          response.message ||
          'Member removed successfully.';

        this.loadMembers();
        this.cdr.detectChanges();
      },

      error: (err) => {

        this.error =
          err.error?.message ||
          'Unable to remove member.';

        this.cdr.detectChanges();
      }
    });
  }
}
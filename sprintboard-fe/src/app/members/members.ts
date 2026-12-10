
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MemberService } from '../services/member.service';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './members.html',
  styleUrl: './members.css'
})
export class Members implements OnInit {

  projectId = '';
  email = '';
  members: any[] = [];
  message = '';
  error = '';

  constructor(private memberService: MemberService) {}

  ngOnInit(): void {
    this.projectId = localStorage.getItem('selectedProjectId') || '';

    if (this.projectId) {
      this.loadMembers();
    } else {
      this.error = 'Please select a project first.';
    }
  }

  loadMembers(): void {
    this.memberService.getMembers(this.projectId).subscribe({
      next: (response) => {
        this.members = response.data || [];
        this.error = '';
      },
      error: (err) => {
        this.error = err.error?.message || 'Unable to load members.';
      }
    });
  }

  addMember(): void {
    if (!this.email.trim()) {
      this.error = 'Please enter member email.';
      return;
    }

    this.memberService.addMember(
      this.projectId,
      this.email.trim().toLowerCase()
    ).subscribe({
      next: (response) => {
        this.message = response.message || 'Member added successfully.';
        this.email = '';
        this.error = '';
        this.loadMembers();
      },
      error: (err) => {
        this.error = err.error?.message || 'Unable to add member.';
      }
    });
  }

  removeMember(id: string): void {
    if (!confirm('Are you sure you want to remove this member?')) {
      return;
    }

    this.memberService.removeMember(this.projectId, id).subscribe({
      next: (response) => {
        this.message = response.message || 'Member removed successfully.';
        this.loadMembers();
      },
      error: (err) => {
        this.error = err.error?.message || 'Unable to remove member.';
      }
    });
  }
}

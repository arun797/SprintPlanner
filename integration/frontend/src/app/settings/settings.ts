
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class Settings implements OnInit {
  private settingsService = inject(SettingsService);

  activeTab = 'profile';

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  projectId = localStorage.getItem('selectedProjectId') || '';

  profile: any = {
    id: '',
    name: '',
    email: '',
    role: '',
    avatar_color: '#6366F1'
  };

  password = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  notifications: any = {
    email_notifications: true,
    in_app_notifications: true,
    sprint_updates: true,
    issue_updates: true,
    comment_updates: true
  };

  projectSettings: any = {
    name: '',
    key: '',
    description: ''
  };

  applicationSettings: any = {
    app_name: 'SprintBoard',
    maintenance_mode: false,
    allow_member_issue_creation: true
  };

  get isGlobalAdmin(): boolean {
    return this.profile.role === 'ADMIN';
  }

  ngOnInit(): void {
    this.loadProfile();
    this.loadNotifications();

    if (this.projectId) {
      this.loadProjectSettings();
    }
  }

  selectTab(tab: string): void {
    this.activeTab = tab;
    this.clearMessages();

    if (tab === 'application' && this.isGlobalAdmin) {
      this.loadApplicationSettings();
    }
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  // PROFILE
  loadProfile(): void {
    this.loading = true;

    this.settingsService.getProfile().subscribe({
      next: (response) => {
        this.profile = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load profile';
      }
    });
  }

  saveProfile(): void {
    this.clearMessages();

    if (!this.profile.name || this.profile.name.trim().length < 2) {
      this.errorMessage = 'Please enter a valid name';
      return;
    }

    this.saving = true;

    const data = {
      name: this.profile.name.trim(),
      avatar_color: this.profile.avatar_color
    };

    this.settingsService.updateProfile(data).subscribe({
      next: (response) => {
        this.profile = response.data;
        this.successMessage = 'Profile updated successfully';
        this.saving = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Profile update failed';
        this.saving = false;
      }
    });
  }

  // PASSWORD
  savePassword(): void {
    this.clearMessages();

    if (!this.password.currentPassword ||
        !this.password.newPassword) {
      this.errorMessage = 'Please fill all password fields';
      return;
    }

    if (this.password.newPassword.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters';
      return;
    }

    if (this.password.newPassword !== this.password.confirmPassword) {
      this.errorMessage = 'New password and confirm password do not match';
      return;
    }

    this.saving = true;

    this.settingsService.changePassword({
      currentPassword: this.password.currentPassword,
      newPassword: this.password.newPassword
    }).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Password changed successfully';

        this.password = {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        };

        this.saving = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Password change failed';
        this.saving = false;
      }
    });
  }

  // NOTIFICATIONS
  loadNotifications(): void {
    this.settingsService.getNotifications().subscribe({
      next: (response) => {
        this.notifications = response.data;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load notifications';
      }
    });
  }

  saveNotifications(): void {
    this.clearMessages();
    this.saving = true;

    this.settingsService.updateNotifications(
      this.notifications
    ).subscribe({
      next: (response) => {
        this.notifications = response.data;
        this.successMessage =
          'Notification preferences saved successfully';
        this.saving = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to save notifications';
        this.saving = false;
      }
    });
  }

  // PROJECT SETTINGS
  loadProjectSettings(): void {
    this.settingsService.getProjectSettings(
      this.projectId
    ).subscribe({
      next: (response) => {
        this.projectSettings = response.data;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load project settings';
      }
    });
  }

  saveProjectSettings(): void {
    this.clearMessages();

    if (!this.projectId) {
      this.errorMessage = 'Please select a project first';
      return;
    }

    this.saving = true;

    this.settingsService.updateProjectSettings(
      this.projectId,
      this.projectSettings
    ).subscribe({
      next: (response) => {
        this.projectSettings = response.data;
        this.successMessage =
          'Project settings updated successfully';
        this.saving = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'You do not have permission to update project settings';
        this.saving = false;
      }
    });
  }

  // APPLICATION SETTINGS
  loadApplicationSettings(): void {
    this.settingsService.getApplicationSettings().subscribe({
      next: (response) => {
        this.applicationSettings = response.data;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load application settings';
      }
    });
  }

  saveApplicationSettings(): void {
    this.clearMessages();
    this.saving = true;

    this.settingsService.updateApplicationSettings(
      this.applicationSettings
    ).subscribe({
      next: (response) => {
        this.applicationSettings = response.data;
        this.successMessage =
          'Application settings updated successfully';
        this.saving = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to update application settings';
        this.saving = false;
      }
    });
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { SettingsService } from '../services/settings.service';

type Section =
  | 'profile'
  | 'security'
  | 'notifications'
  | 'appearance'
  | 'project'
  | 'members'
  | 'projectPermissions'
  | 'application'
  | 'users'
  | 'globalPermissions'
  | 'system'
  | 'maintenance';

type ProjectMemberRole = 'MEMBER' | 'ADMIN';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class Settings implements OnInit {

  private settingsService = inject(SettingsService);

  // =====================================
  // USER AND ROLE
  // =====================================

  profile: any = {};

  globalRole = 'USER';
  projectRole = '';
  currentUserId = '';

  projectId = localStorage.getItem('selectedProjectId') || '';

  isGlobalAdmin = false;
  isProjectAdmin = false;

  // =====================================
  // UI STATE
  // =====================================

  activeSection: Section = 'profile';

  loading = false;
  saving = false;

  successMessage = '';
  errorMessage = '';

  // =====================================
  // PROFILE
  // =====================================

  profileForm = {
    name: '',
    avatar_color: '#6366F1'
  };

  // =====================================
  // SECURITY
  // =====================================

  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  // =====================================
  // NOTIFICATIONS
  // =====================================

  notifications: any = {
    email_notifications: true,
    in_app_notifications: true,
    sprint_updates: true,
    issue_updates: true,
    comment_updates: true
  };

  // =====================================
  // APPEARANCE
  // =====================================

  appearance: any = {
    theme: 'LIGHT',
    compact_mode: false
  };

  // =====================================
  // PROJECT DETAILS
  // =====================================

  project: any = {
    name: '',
    key: '',
    description: ''
  };

  // =====================================
  // PROJECT MEMBERS
  // =====================================

  members: any[] = [];

  memberForm: {
    email: string;
    role: ProjectMemberRole;
  } = {
    email: '',
    role: 'MEMBER'
  };

  // =====================================
  // PROJECT PERMISSIONS
  // =====================================

  projectPermissions: any = {
    allow_member_issue_creation: true,
    allow_member_issue_movement: true,
    allow_member_comments: true
  };

  // =====================================
  // GLOBAL APPLICATION
  // =====================================

  application: any = {
    app_name: 'SprintBoard',
    app_description: 'Agile Project Management System',
    support_email: ''
  };

  // =====================================
  // GLOBAL USERS
  // =====================================

  users: any[] = [];

  get globalUsers(): any[] {
    return this.users;
  }

  // =====================================
  // GLOBAL PERMISSIONS
  // =====================================

  globalPermissions: any = {
    allow_user_signup: true,
    allow_project_creation: true
  };

  // =====================================
  // SYSTEM CONFIGURATION
  // =====================================

  systemConfiguration: any = {
    session_timeout_minutes: 60,
    max_attachment_size_mb: 10
  };

  // =====================================
  // MAINTENANCE
  // =====================================

  maintenanceMode = false;

  // =====================================
  // INITIALIZATION
  // =====================================

  ngOnInit(): void {
    this.loadProfile();
  }

  // =====================================
  // COMMON HELPERS
  // =====================================

  private getData(response: any): any {
    return response?.data ?? response;
  }

  private showSuccess(message: string): void {
    this.successMessage = message;
    this.errorMessage = '';
  }

  private showError(error: any): void {
    this.errorMessage =
      error?.error?.message ||
      error?.message ||
      'Something went wrong. Please try again.';

    this.successMessage = '';
  }

  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  // =====================================
  // LOAD PROFILE AND DETERMINE ROLE
  // =====================================

  loadProfile(): void {
    this.loading = true;

    this.settingsService.getProfile().subscribe({
      next: (response) => {
        this.profile = this.getData(response);

        this.currentUserId = String(this.profile.id);
        this.globalRole = this.profile.role || 'USER';

        this.isGlobalAdmin = this.globalRole === 'ADMIN';

        this.profileForm = {
          name: this.profile.name || '',
          avatar_color: this.profile.avatar_color || '#6366F1'
        };

        if (this.isGlobalAdmin) {
          this.isProjectAdmin = true;
          this.projectRole = 'ADMIN';

          this.loadAccountSettings();
          this.loadGlobalSettings();
          this.loadProjectSettings();

          this.loading = false;
        } else {
          this.loadProjectRole();
        }
      },
      error: (error) => {
        this.loading = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // UPDATE PROFILE
  // =====================================

  saveProfile(): void {
    if (!this.profileForm.name.trim()) {
      this.showError('Name is required.');
      return;
    }

    this.saving = true;
    this.clearMessages();

    this.settingsService.updateProfile(this.profileForm).subscribe({
      next: (response) => {
        this.profile = this.getData(response) || this.profile;

        this.profileForm = {
          name: this.profile.name || this.profileForm.name,
          avatar_color:
            this.profile.avatar_color || this.profileForm.avatar_color
        };

        this.saving = false;
        this.showSuccess('Profile updated successfully.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // CHANGE PASSWORD
  // =====================================

  savePassword(): void {
    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = this.passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      this.showError('Please fill all password fields.');
      return;
    }

    if (newPassword.length < 8) {
      this.showError('New password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      this.showError('New password and confirm password do not match.');
      return;
    }

    this.saving = true;
    this.clearMessages();

    this.settingsService.changePassword({
      currentPassword,
      newPassword
    }).subscribe({
      next: () => {
        this.passwordForm = {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        };

        this.saving = false;
        this.showSuccess('Password changed successfully.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // LOAD PROJECT ROLE
  // =====================================

  private loadProjectRole(): void {
    if (!this.projectId) {
      this.isProjectAdmin = false;
      this.loadAccountSettings();
      this.loading = false;
      return;
    }

    this.settingsService.getProjectMembers(this.projectId).subscribe({
      next: (response) => {
        const members = this.getData(response) || [];

        const currentMember = members.find(
          (member: any) =>
            String(member.user_id) === this.currentUserId
        );

        this.projectRole = currentMember?.role || '';
        this.isProjectAdmin = this.projectRole === 'ADMIN';

        this.loadAccountSettings();

        if (this.isProjectAdmin) {
          this.loadProjectSettings();
        }

        this.loading = false;
      },
      error: () => {
        this.projectRole = '';
        this.isProjectAdmin = false;

        this.loadAccountSettings();

        this.loading = false;
      }
    });
  }

  // =====================================
  // ACCOUNT SETTINGS
  // =====================================

  private loadAccountSettings(): void {
    this.loadNotifications();
    this.loadAppearance();
  }

  // =====================================
  // NOTIFICATIONS
  // =====================================

  loadNotifications(): void {
    this.settingsService.getNotifications().subscribe({
      next: (response) => {
        this.notifications = {
          ...this.notifications,
          ...this.getData(response)
        };
      },
      error: (error) => this.showError(error)
    });
  }

  saveNotifications(): void {
    this.saving = true;

    this.settingsService.updateNotifications(
      this.notifications
    ).subscribe({
      next: (response) => {
        this.notifications = {
          ...this.notifications,
          ...this.getData(response)
        };

        this.saving = false;
        this.showSuccess('Notification preferences saved.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // APPEARANCE
  // =====================================

  loadAppearance(): void {
    this.settingsService.getAppearance().subscribe({
      next: (response) => {
        this.appearance = {
          ...this.appearance,
          ...this.getData(response)
        };
      },
      error: (error) => this.showError(error)
    });
  }

  saveAppearance(): void {
    this.saving = true;

    this.settingsService.updateAppearance(
      this.appearance
    ).subscribe({
      next: (response) => {
        this.appearance = {
          ...this.appearance,
          ...this.getData(response)
        };

        this.saving = false;
        this.showSuccess('Appearance preferences saved.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // PROJECT SETTINGS LOAD
  // =====================================

  private loadProjectSettings(): void {
    if (!this.projectId) {
      return;
    }

    this.loadProjectDetails();
    this.loadMembers();
    this.loadProjectPermissions();
  }

  // =====================================
  // PROJECT DETAILS
  // =====================================

  loadProjectDetails(): void {
    if (!this.projectId) return;

    this.settingsService.getProjectSettings(
      this.projectId
    ).subscribe({
      next: (response) => {
        this.project = this.getData(response);
      },
      error: (error) => this.showError(error)
    });
  }

  saveProject(): void {
    if (!this.projectId) {
      this.showError('Project selection is required.');
      return;
    }

    this.saving = true;

    this.settingsService.updateProjectSettings(
      this.projectId,
      this.project
    ).subscribe({
      next: (response) => {
        this.project = this.getData(response);

        this.saving = false;
        this.showSuccess('Project details updated.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // PROJECT MEMBERS
  // =====================================

  loadMembers(): void {
    if (!this.projectId) return;

    this.settingsService.getProjectMembers(
      this.projectId
    ).subscribe({
      next: (response) => {
        this.members = this.getData(response) || [];
      },
      error: (error) => this.showError(error)
    });
  }

  addMember(): void {
    if (!this.projectId) {
      this.showError('Project selection is required.');
      return;
    }

    if (!this.memberForm.email.trim()) {
      this.showError('Member email is required.');
      return;
    }

    this.saving = true;

    const memberData: {
      email: string;
      role: ProjectMemberRole;
    } = {
      email: this.memberForm.email.trim(),
      role: this.memberForm.role
    };

    this.settingsService.addProjectMember(
      this.projectId,
      memberData
    ).subscribe({
      next: () => {
        this.memberForm = {
          email: '',
          role: 'MEMBER'
        };

        this.loadMembers();

        this.saving = false;
        this.showSuccess('Project member added successfully.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  updateMemberRole(member: any): void {
    if (!this.projectId) return;

    this.settingsService.updateProjectMember(
      this.projectId,
      member.user_id,
      { role: member.role }
    ).subscribe({
      next: () => {
        this.showSuccess('Member role updated.');
        this.loadMembers();
      },
      error: (error) => {
        this.showError(error);
        this.loadMembers();
      }
    });
  }

  removeMember(member: any): void {
    if (!this.projectId) return;

    const confirmed = window.confirm(
      `Remove ${member.user?.name || member.name || 'this member'} from the project?`
    );

    if (!confirmed) return;

    this.settingsService.removeProjectMember(
      this.projectId,
      member.user_id
    ).subscribe({
      next: () => {
        this.showSuccess('Project member removed.');
        this.loadMembers();
      },
      error: (error) => this.showError(error)
    });
  }

  // =====================================
  // PROJECT PERMISSIONS
  // =====================================

  loadProjectPermissions(): void {
    if (!this.projectId) return;

    this.settingsService.getProjectPermissions(
      this.projectId
    ).subscribe({
      next: (response) => {
        this.projectPermissions = {
          ...this.projectPermissions,
          ...this.getData(response)
        };
      },
      error: (error) => this.showError(error)
    });
  }

  saveProjectPermissions(): void {
    if (!this.projectId) {
      this.showError('Project selection is required.');
      return;
    }

    this.saving = true;

    this.settingsService.updateProjectPermissions(
      this.projectId,
      this.projectPermissions
    ).subscribe({
      next: (response) => {
        this.projectPermissions = {
          ...this.projectPermissions,
          ...this.getData(response)
        };

        this.saving = false;
        this.showSuccess('Project permissions updated.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // GLOBAL SETTINGS LOAD
  // =====================================

  private loadGlobalSettings(): void {
    if (!this.isGlobalAdmin) return;

    this.loadApplication();
    this.loadGlobalUsers();
    this.loadGlobalPermissions();
    this.loadSystemConfiguration();
  }

  // =====================================
  // APPLICATION DETAILS
  // =====================================

  loadApplication(): void {
    if (!this.isGlobalAdmin) return;

    this.settingsService.getApplicationSettings().subscribe({
      next: (response) => {
        const data = this.getData(response) || {};

        this.application = {
          app_name: data.app_name || 'SprintBoard',
          app_description:
            data.app_description || 'Agile Project Management System',
          support_email: data.support_email || ''
        };

        this.maintenanceMode = !!data.maintenance_mode;
      },
      error: (error) => this.showError(error)
    });
  }

  saveApplication(): void {
    if (!this.isGlobalAdmin) return;

    this.saving = true;

    this.settingsService.updateApplicationSettings(
      this.application
    ).subscribe({
      next: (response) => {
        const data = this.getData(response) || {};

        this.application = {
          app_name: data.app_name || this.application.app_name,
          app_description:
            data.app_description || this.application.app_description,
          support_email:
            data.support_email || this.application.support_email
        };

        this.saving = false;
        this.showSuccess('Application details updated.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // GLOBAL USERS
  // =====================================

  loadGlobalUsers(): void {
    if (!this.isGlobalAdmin) return;

    this.settingsService.getGlobalUsers().subscribe({
      next: (response) => {
        this.users = this.getData(response) || [];
      },
      error: (error) => this.showError(error)
    });
  }

  updateUserRole(user: any): void {
    if (!this.isGlobalAdmin) return;

    this.settingsService.updateGlobalUser(
      user.id,
      { role: user.role }
    ).subscribe({
      next: () => {
        this.showSuccess('Global user role updated.');
        this.loadGlobalUsers();
      },
      error: (error) => {
        this.showError(error);
        this.loadGlobalUsers();
      }
    });
  }

  // =====================================
  // GLOBAL PERMISSIONS
  // =====================================

  loadGlobalPermissions(): void {
    if (!this.isGlobalAdmin) return;

    this.settingsService.getGlobalPermissions().subscribe({
      next: (response) => {
        this.globalPermissions = {
          ...this.globalPermissions,
          ...this.getData(response)
        };
      },
      error: (error) => this.showError(error)
    });
  }

  saveGlobalPermissions(): void {
    if (!this.isGlobalAdmin) return;

    this.saving = true;

    this.settingsService.updateGlobalPermissions(
      this.globalPermissions
    ).subscribe({
      next: (response) => {
        this.globalPermissions = {
          ...this.globalPermissions,
          ...this.getData(response)
        };

        this.saving = false;
        this.showSuccess('Global permissions updated.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // SYSTEM CONFIGURATION
  // =====================================

  loadSystemConfiguration(): void {
    if (!this.isGlobalAdmin) return;

    this.settingsService.getSystemConfiguration().subscribe({
      next: (response) => {
        this.systemConfiguration = {
          ...this.systemConfiguration,
          ...this.getData(response)
        };
      },
      error: (error) => this.showError(error)
    });
  }

  saveSystemConfiguration(): void {
    if (!this.isGlobalAdmin) return;

    this.saving = true;

    this.settingsService.updateSystemConfiguration(
      this.systemConfiguration
    ).subscribe({
      next: (response) => {
        this.systemConfiguration = {
          ...this.systemConfiguration,
          ...this.getData(response)
        };

        this.saving = false;
        this.showSuccess('System configuration updated.');
      },
      error: (error) => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  // =====================================
  // MAINTENANCE MODE
  // =====================================

  toggleMaintenance(): void {
    if (!this.isGlobalAdmin) return;

    const newValue = !this.maintenanceMode;

    this.settingsService.updateMaintenanceMode(
      newValue
    ).subscribe({
      next: (response) => {
        const data = this.getData(response);

        this.maintenanceMode = !!data.maintenance_mode;

        this.showSuccess(
          this.maintenanceMode
            ? 'Maintenance mode enabled.'
            : 'Maintenance mode disabled.'
        );
      },
      error: (error) => this.showError(error)
    });
  }

  // =====================================
  // NAVIGATION
  // =====================================

  selectSection(section: Section): void {
    this.activeSection = section;
    this.clearMessages();
  }
}
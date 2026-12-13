import { Routes } from '@angular/router';

// Authentication
import { Login } from './auth/login/login';
import { Signup } from './auth/signup/signup';
import { Success } from './auth/success/success';

// Intern A
import { Dashboard } from './dashboard/dashboard';
import { Projects } from './projects/projects';
import { ProjectDetails } from './projects/project-details/project-details';
import { Members } from './members/members';

// Intern B
import { Backlog } from './features/backlog/backlog';
import { IssueDetails } from './features/issues/issue-details/issue-details';
import { IssueList } from './features/issues/issue-list/issue-list';
// Intern C
import { SprintList } from './features/sprints/sprint-list/sprint-list';
import { BoardComponent } from './features/board/board';
import { ReportsComponent } from './features/reports/reports';

// Authentication Guard
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // AUTHENTICATION

  {
    path: 'login',
    component: Login
  },

  {
    path: 'signup',
    component: Signup
  },

  {
    path: 'success',
    component: Success
  },

  // INTERN A - DASHBOARD

  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },

  {
    path: 'projects',
    component: Projects,
    canActivate: [authGuard]
  },

  {
    path: 'projects/:projectId/members',
    component: Members,
    canActivate: [authGuard]
  },

  // INTERN B - ISSUES AND BACKLOG

  {
    path: 'projects/:projectId/backlog',
    component: Backlog,
    canActivate: [authGuard]
  },

  {
    path: 'issues/:issueId',
    component: IssueDetails,
    canActivate: [authGuard]
  },
  {
    path:'projects/:projectId/issues',
    component:IssueList,
    canActivate:[authGuard]
  }
,
  // INTERN C - SPRINTS, BOARD, REPORTS

  {
    path: 'projects/:projectId/sprints',
    component: SprintList,
    canActivate: [authGuard]
  },

  {
    path: 'projects/:projectId/board',
    component: BoardComponent,
    canActivate: [authGuard]
  },

  {
    path: 'projects/:projectId/reports',
    component: ReportsComponent,
    canActivate: [authGuard]
  },

  // PROJECT DETAILS

  {
    path: 'projects/:projectId',
    component: ProjectDetails,
    canActivate: [authGuard]
  },

  // TEMPORARY COMPATIBILITY ROUTES

  {
    path: 'backlog',
    redirectTo: 'projects',
    pathMatch: 'full'
  },

  {
    path: 'sprints',
    redirectTo:'projects',
    pathMatch:'full'
  },

  {
    path: 'board',
   redirectTo:'projects',
   pathMatch:'full'
  },

  {
    path: 'reports',
    redirectTo:'projects',
    pathMatch:'full'
  },

  // INVALID ROUTES

  {
    path: '**',
    redirectTo: 'login'
  }
];
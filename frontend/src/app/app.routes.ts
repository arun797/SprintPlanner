import { Routes } from '@angular/router';

import { Login } from './auth/login/login';
import { Signup } from './auth/signup/signup';
import { Success } from './auth/success/success';

import { Backlog } from './features/backlog/backlog';
import { IssueDetails } from './features/issues/issue-details/issue-details';

import { SprintList } from './features/sprints/sprint-list/sprint-list';
import { BoardComponent } from './features/board/board';
import { ReportsComponent } from './features/reports/reports';

import { authGuard } from './guards/auth-guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // Authentication routes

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

  // Intern B routes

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

  // Temporary compatibility route

  {
    path: 'backlog',
    redirectTo: 'projects/1/backlog',
    pathMatch: 'full'
  },

  // Intern C routes

  {
    path: 'sprints',
    component: SprintList,
    canActivate: [authGuard]
  },

  {
    path: 'board',
    component: BoardComponent,
    canActivate: [authGuard]
  },

  {
    path: 'reports',
    component: ReportsComponent,
    canActivate: [authGuard]
  },

  // Invalid routes

  {
    path: '**',
    redirectTo: 'login'
  }
];
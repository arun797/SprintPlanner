import { Routes } from '@angular/router';
import { Backlog } from './features/backlog/backlog';
import { IssueDetails } from './features/issues/issue-details/issue-details';
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'projects/1/backlog',
    pathMatch: 'full'
  },
  {
    path: 'projects/:projectId/backlog',
    component: Backlog
  },
  {
    path: 'issues/:issueId',
    component: IssueDetails
  }
];
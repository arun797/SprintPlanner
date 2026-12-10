import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { Signup } from './auth/signup/signup';
import { Success } from './auth/success/success';
import { SprintList } from './features/sprints/sprint-list/sprint-list';
import { authGuard } from './guards/auth-guard';
import { Backlog } from './features/backlog/backlog';
import { BoardComponent } from './features/board/board';
import { ReportsComponent } from './features/reports/reports';
export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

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

  // Protected Sprint Management page
  {
    path: 'sprints',
    component: SprintList,
    canActivate: [authGuard]
  },
  {
   path: 'backlog',
    component: Backlog,
    canActivate: [authGuard]
},
{
  path: 'board',
  component: BoardComponent
},
{
  path: 'reports',
  component: ReportsComponent
},
  {
    path: '**',
    redirectTo: 'login'
  }
  

];
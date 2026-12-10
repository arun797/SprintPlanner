import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const token = authService.getToken();

  const isBackendRequest =
    req.url.startsWith('http://localhost:3000/api/');

  const isPublicRequest =
    req.url.includes('/api/auth/login') ||
    req.url.includes('/api/auth/signup');

  if (
    !isBackendRequest ||
    isPublicRequest ||
    !token ||
    token === 'undefined' ||
    token === 'null'
  ) {
    return next(req);
  }

  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(authReq);
};
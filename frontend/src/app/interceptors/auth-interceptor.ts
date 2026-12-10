import { HttpInterceptorFn } from '@angular/common/http';
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  console.log('Interceptor called');
  console.log('Token available:', Boolean(token));
  if (token && req.url.startsWith('http://localhost:3000/api/')) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('Authorization header attached');
    return next(authReq);
  }
  return next(req);
};
import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError, tap } from 'rxjs';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

export const apiInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const snackBar = inject(MatSnackBar);

  // Clone request and add headers
  const apiReq = req.clone({
    setHeaders: { 'X-App-Name': 'AuraMusicApp' }
  });

  return next(apiReq).pipe(
    tap(() => { /* successful response – could log here */ }),
    catchError((error: HttpErrorResponse) => {
      const msg = error.status === 404
        ? 'Resource not found.'
        : error.status === 0
          ? 'Network error. Please check your connection.'
          : `Server error: ${error.status}`;
      snackBar.open(msg, 'Dismiss', { duration: 4000, panelClass: ['error-snack'] });
      return throwError(() => error);
    })
  );
};

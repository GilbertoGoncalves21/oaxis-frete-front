import { APP_INITIALIZER, ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { MAT_DIALOG_DEFAULT_OPTIONS, MatDialogConfig } from '@angular/material/dialog';
import { provideNgxMask } from 'ngx-mask';
import { routes } from './app.routes';
import { authInterceptor, errorInterceptor } from './core/interceptors';
import { AuthService } from './core/auth/auth.service';

const dialogDefaults: MatDialogConfig = {
  maxWidth: '95vw',
  width: '100%',
  panelClass: 'app-dialog',
  autoFocus: 'first-tabbable',
  restoreFocus: true,
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, errorInterceptor])
    ),
    provideAnimationsAsync(),
    provideNgxMask(),
    { provide: MAT_DIALOG_DEFAULT_OPTIONS, useValue: dialogDefaults },
    {
      provide: APP_INITIALIZER,
      useFactory: () => {
        const authService = inject(AuthService);
        return () => authService.checkSession();
      },
      multi: true,
    },
  ],
};

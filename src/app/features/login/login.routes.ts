import { Routes } from '@angular/router';

export const LOGIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/login-page/login-page.component').then(m => m.LoginPageComponent),
  },
  {
    path: 'cadastro/transportadora',
    loadComponent: () =>
      import('./pages/register-carrier-page/register-carrier-page.component').then(m => m.RegisterCarrierPageComponent),
  },
  {
    path: 'cadastro/motorista',
    loadComponent: () =>
      import('./pages/register-driver-page/register-driver-page.component').then(m => m.RegisterDriverPageComponent),
  },
  {
    path: 'esqueci-senha',
    loadComponent: () =>
      import('./pages/forgot-password-page/forgot-password-page.component').then(m => m.ForgotPasswordPageComponent),
  },
  {
    path: 'verificar-email',
    loadComponent: () =>
      import('./pages/verify-email-page/verify-email-page.component').then(m => m.VerifyEmailPageComponent),
  },
  {
    path: 'redefinir-senha',
    loadComponent: () =>
      import('./pages/reset-password-page/reset-password-page.component').then(m => m.ResetPasswordPageComponent),
  },
];

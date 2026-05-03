import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { loginGuard } from './core/guards/login.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: '',
    loadComponent: () =>
      import('./core/layouts/auth-layout/auth-layout.component').then(m => m.AuthLayoutComponent),
    canActivate: [loginGuard],
    children: [
      {
        path: 'login',
        loadChildren: () => import('./features/login/login.routes').then(m => m.LOGIN_ROUTES),
      },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./core/layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'home',
        loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES),
      },
      {
        path: 'fretes',
        loadChildren: () => import('./features/freights/freights.routes').then(m => m.FREIGHTS_ROUTES),
      },
      {
        path: 'contatos',
        loadChildren: () => import('./features/contacts/contacts.routes').then(m => m.CONTACTS_ROUTES),
      },
      {
        path: 'reclamacoes',
        loadChildren: () => import('./features/complaints/complaints.routes').then(m => m.COMPLAINTS_ROUTES),
      },
      {
        path: 'perfil',
        loadChildren: () => import('./features/profile/profile.routes').then(m => m.PROFILE_ROUTES),
      },
      {
        path: 'admin',
        loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: 'home' },
];


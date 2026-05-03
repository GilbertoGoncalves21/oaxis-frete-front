import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'transportadoras',
    loadComponent: () =>
      import('./pages/admin-carriers-page/admin-carriers-page.component').then(m => m.AdminCarriersPageComponent),
  },
  {
    path: 'motoristas',
    loadComponent: () =>
      import('./pages/admin-drivers-page/admin-drivers-page.component').then(m => m.AdminDriversPageComponent),
  },
  {
    path: 'reclamacoes',
    loadComponent: () =>
      import('../complaints/pages/complaints-page/complaints-page.component').then(m => m.ComplaintsPageComponent),
  },
  {
    path: '',
    redirectTo: 'transportadoras',
    pathMatch: 'full',
  },
];

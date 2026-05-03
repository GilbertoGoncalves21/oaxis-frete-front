import { Routes } from '@angular/router';

export const FREIGHTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/freight-list-page/freight-list-page.component').then(m => m.FreightListPageComponent),
  },
  {
    path: 'novo',
    loadComponent: () =>
      import('./pages/freight-form-page/freight-form-page.component').then(m => m.FreightFormPageComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/freight-detail-page/freight-detail-page.component').then(m => m.FreightDetailPageComponent),
  },
  {
    path: ':id/editar',
    loadComponent: () =>
      import('./pages/freight-form-page/freight-form-page.component').then(m => m.FreightFormPageComponent),
  },
];

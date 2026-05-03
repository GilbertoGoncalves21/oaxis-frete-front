import { Routes } from '@angular/router';

export const COMPLAINTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/complaints-page/complaints-page.component').then(m => m.ComplaintsPageComponent),
  },
];

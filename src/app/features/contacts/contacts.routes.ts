import { Routes } from '@angular/router';

export const CONTACTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/contacts-page/contacts-page.component').then(m => m.ContactsPageComponent),
  },
];

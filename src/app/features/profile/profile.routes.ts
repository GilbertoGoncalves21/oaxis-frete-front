import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';

export const PROFILE_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => {
            const auth = inject(AuthService);
            if (auth.currentUser()?.role === 'DRIVER') {
                return import('./pages/driver-profile-page/driver-profile-page.component').then(
                    (m) => m.DriverProfilePageComponent,
                );
            }
            return import('./pages/carrier-profile-page/carrier-profile-page.component').then(
                (m) => m.CarrierProfilePageComponent,
            );
        },
    },
    {
        path: 'transportadora',
        loadComponent: () =>
            import('./pages/carrier-profile-page/carrier-profile-page.component').then(
                (m) => m.CarrierProfilePageComponent,
            ),
    },
    {
        path: 'motorista',
        loadComponent: () =>
            import('./pages/driver-profile-page/driver-profile-page.component').then(
                (m) => m.DriverProfilePageComponent,
            ),
    },
];

import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { ChangePasswordRequest } from 'src/app/core/auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { DriverProfilePageComponent } from './driver-profile-page.component';
import {
    DriverProfileResponse,
    DriverProfileUpdateRequest,
    ProfileService,
} from '../../services/profile.service';

const CURRENT_PASSWORD = 'senha-atual';
const NEW_PASSWORD = 'nova-senha';
const ACCOUNT_TYPE = 'driver';
const UPDATED_FULL_NAME = 'Motorista Oaxis Atualizado';
const UPDATED_WHATSAPP = '+55 (42) 99846-6575';
const UPDATED_WHATSAPP_DIGITS = '5542998466575';

describe('DriverProfilePageComponent', () => {
    let driverProfile: DriverProfileResponse;
    let driverUpdateRequest: DriverProfileUpdateRequest | undefined;
    let changePasswordRequest: ChangePasswordRequest | undefined;
    let changePasswordAccountType: 'carrier' | 'driver' | undefined;

    beforeEach(async () => {
        driverUpdateRequest = undefined;
        changePasswordRequest = undefined;
        changePasswordAccountType = undefined;

        driverProfile = {
            id: 'driver-1',
            cpf: '12345678909',
            fullName: 'Motorista Oaxis',
            email: 'motorista@oaxis.com',
            whatsapp: '5511999999999',
            status: 'ACTIVE',
            createdAt: '2026-05-01T00:00:00Z',
        };

        const profileService = {
            getDriverProfile: (): Observable<DriverProfileResponse> => of(driverProfile),
            updateDriverProfile: (
                request: DriverProfileUpdateRequest,
            ): Observable<DriverProfileResponse> => {
                driverUpdateRequest = request;
                return of(driverProfile);
            },
        } satisfies Pick<ProfileService, 'getDriverProfile' | 'updateDriverProfile'>;

        const authService = {
            changePassword: (
                request: ChangePasswordRequest,
                accountType: 'carrier' | 'driver',
            ): Observable<void> => {
                changePasswordRequest = request;
                changePasswordAccountType = accountType;
                return of(undefined);
            },
        } satisfies Pick<AuthService, 'changePassword'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation((): void => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation((): void => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation((): void => undefined);

        await TestBed.configureTestingModule({
            imports: [DriverProfilePageComponent],
            providers: [
                { provide: ProfileService, useValue: profileService },
                { provide: AuthService, useValue: authService },
            ],
        })
            .overrideComponent(DriverProfilePageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should send password confirmation when changing driver password', () => {
        const fixture = TestBed.createComponent(DriverProfilePageComponent);
        const component = fixture.componentInstance;

        component.passwordForm.setValue({
            currentPassword: CURRENT_PASSWORD,
            newPassword: NEW_PASSWORD,
            confirmPassword: NEW_PASSWORD,
        });

        component.changePassword();

        expect(changePasswordRequest).toEqual({
            currentPassword: CURRENT_PASSWORD,
            newPassword: NEW_PASSWORD,
            confirmPassword: NEW_PASSWORD,
        });
        expect(changePasswordAccountType).toBe(ACCOUNT_TYPE);
    });

    it('should preserve required driver email when saving editable profile fields', () => {
        const fixture = TestBed.createComponent(DriverProfilePageComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;

        component.profileForm.setValue({
            fullName: UPDATED_FULL_NAME,
            whatsapp: UPDATED_WHATSAPP,
        });

        component.saveProfile();

        expect(driverUpdateRequest).toEqual({
            fullName: UPDATED_FULL_NAME,
            email: driverProfile.email,
            whatsapp: UPDATED_WHATSAPP_DIGITS,
        });
    });
});

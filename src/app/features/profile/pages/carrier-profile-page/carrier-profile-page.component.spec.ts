import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { ChangePasswordRequest } from 'src/app/core/auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { CarrierProfilePageComponent } from './carrier-profile-page.component';
import {
    CarrierProfileResponse,
    CarrierProfileUpdateRequest,
    ProfileService,
} from '../../services/profile.service';

const CURRENT_PASSWORD = 'senha-atual';
const NEW_PASSWORD = 'nova-senha';
const ACCOUNT_TYPE = 'carrier';
const UPDATED_TRADE_NAME = 'Oaxis Fretes';
const UPDATED_WHATSAPP = '+55 (42) 99846-6575';
const UPDATED_WHATSAPP_DIGITS = '5542998466575';

describe('CarrierProfilePageComponent', () => {
    let carrierProfile: CarrierProfileResponse;
    let carrierUpdateRequest: CarrierProfileUpdateRequest | undefined;
    let changePasswordRequest: ChangePasswordRequest | undefined;
    let changePasswordAccountType: 'carrier' | 'driver' | undefined;

    beforeEach(async () => {
        carrierUpdateRequest = undefined;
        changePasswordRequest = undefined;
        changePasswordAccountType = undefined;

        carrierProfile = {
            id: 'carrier-1',
            cnpj: '12345678000199',
            legalName: 'Oaxis Transportes LTDA',
            tradeName: 'Oaxis',
            email: 'contato@oaxis.com',
            whatsapp: '5511999999999',
            isAdmin: false,
            createdAt: '2026-05-01T00:00:00Z',
        };

        const profileService = {
            getCarrierProfile: (): Observable<CarrierProfileResponse> => of(carrierProfile),
            updateCarrierProfile: (
                request: CarrierProfileUpdateRequest,
            ): Observable<CarrierProfileResponse> => {
                carrierUpdateRequest = request;
                return of(carrierProfile);
            },
        } satisfies Pick<ProfileService, 'getCarrierProfile' | 'updateCarrierProfile'>;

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
            imports: [CarrierProfilePageComponent],
            providers: [
                { provide: ProfileService, useValue: profileService },
                { provide: AuthService, useValue: authService },
            ],
        })
            .overrideComponent(CarrierProfilePageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should send password confirmation when changing carrier password', () => {
        const fixture = TestBed.createComponent(CarrierProfilePageComponent);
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

    it('should preserve required carrier fields when saving editable profile fields', () => {
        const fixture = TestBed.createComponent(CarrierProfilePageComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;

        component.profileForm.setValue({
            tradeName: UPDATED_TRADE_NAME,
            whatsapp: UPDATED_WHATSAPP,
        });

        component.saveProfile();

        expect(carrierUpdateRequest).toEqual({
            legalName: carrierProfile.legalName,
            tradeName: UPDATED_TRADE_NAME,
            email: carrierProfile.email,
            whatsapp: UPDATED_WHATSAPP_DIGITS,
        });
    });
});

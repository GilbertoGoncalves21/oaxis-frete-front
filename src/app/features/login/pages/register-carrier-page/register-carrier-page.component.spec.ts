import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import {
    CarrierRegisterRequest,
    CarrierRegisterResponse,
} from 'src/app/core/auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { RegisterCarrierPageComponent } from './register-carrier-page.component';

const REGISTER_RESPONSE: CarrierRegisterResponse = {
    id: 'carrier-1',
    cnpj: '12345678000199',
    legalName: 'Oaxis Transportes',
    tradeName: 'Oaxis',
    email: 'contato@oaxis.com',
    isAdmin: false,
    status: 'PENDING_EMAIL_CONFIRMATION',
    createdAt: '2026-05-01T00:00:00Z',
};

describe('RegisterCarrierPageComponent', () => {
    let registerPayload: CarrierRegisterRequest | undefined;
    const navigate = vi.fn(() => Promise.resolve(true));

    beforeEach(async () => {
        registerPayload = undefined;
        navigate.mockClear();

        const authService = {
            registerCarrier: (payload: CarrierRegisterRequest) => {
                registerPayload = payload;
                return of(REGISTER_RESPONSE);
            },
        } satisfies Pick<AuthService, 'registerCarrier'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [RegisterCarrierPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: Router, useValue: { navigate } },
            ],
        })
            .overrideComponent(RegisterCarrierPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should block submit when passwords do not match', () => {
        const fixture = TestBed.createComponent(RegisterCarrierPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            cnpj: '12345678000199',
            legalName: 'Oaxis Transportes',
            tradeName: 'Oaxis',
            email: 'contato@oaxis.com',
            whatsapp: '42999990000',
            password: '123456',
            confirmPassword: '654321',
        });

        component.submit();

        expect(registerPayload).toBeUndefined();
        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('As senhas não conferem.');
    });

    it('should submit carrier registration and navigate to verify-email on success', () => {
        const fixture = TestBed.createComponent(RegisterCarrierPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            cnpj: '12345678000199',
            legalName: 'Oaxis Transportes',
            tradeName: 'Oaxis',
            email: 'contato@oaxis.com',
            whatsapp: '42999990000',
            password: '123456',
            confirmPassword: '123456',
        });

        component.submit();

        expect(registerPayload?.cnpj).toBe('12345678000199');
        expect(navigate).toHaveBeenCalledWith(['/login/verificar-email'], {
            queryParams: { entityId: REGISTER_RESPONSE.id },
        });
    });

    it('should show backend conflict message on 409', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'registerCarrier').mockReturnValue(
            throwError(
                () =>
                    new HttpErrorResponse({
                        status: 409,
                        error: { message: 'E-mail ou CNPJ já existe' },
                    }),
            ),
        );

        const fixture = TestBed.createComponent(RegisterCarrierPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            cnpj: '12345678000199',
            legalName: 'Oaxis Transportes',
            tradeName: 'Oaxis',
            email: 'contato@oaxis.com',
            whatsapp: '42999990000',
            password: '123456',
            confirmPassword: '123456',
        });

        component.submit();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('E-mail ou CNPJ já existe');
    });
});

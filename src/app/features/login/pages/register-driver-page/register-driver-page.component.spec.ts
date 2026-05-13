import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import {
    DriverRegisterRequest,
    DriverRegisterResponse,
} from 'src/app/core/auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { RegisterDriverPageComponent } from './register-driver-page.component';

const REGISTER_RESPONSE: DriverRegisterResponse = {
    id: 'driver-1',
    cpf: '12345678909',
    fullName: 'Motorista Oaxis',
    email: 'driver@oaxis.com',
    status: 'PENDING_EMAIL_CONFIRMATION',
    createdAt: '2026-05-01T00:00:00Z',
};

describe('RegisterDriverPageComponent', () => {
    let registerPayload: DriverRegisterRequest | undefined;
    const navigate = vi.fn(() => Promise.resolve(true));

    beforeEach(async () => {
        registerPayload = undefined;
        navigate.mockClear();

        const authService = {
            registerDriver: (payload: DriverRegisterRequest) => {
                registerPayload = payload;
                return of(REGISTER_RESPONSE);
            },
        } satisfies Pick<AuthService, 'registerDriver'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [RegisterDriverPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: Router, useValue: { navigate } },
            ],
        })
            .overrideComponent(RegisterDriverPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should block submit when passwords do not match', () => {
        const fixture = TestBed.createComponent(RegisterDriverPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            cpf: '12345678909',
            fullName: 'Motorista Oaxis',
            email: 'driver@oaxis.com',
            whatsapp: '42999990000',
            password: '123456',
            confirmPassword: '654321',
        });

        component.submit();

        expect(registerPayload).toBeUndefined();
        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('As senhas não conferem.');
    });

    it('should submit driver registration and navigate to verify-email on success', () => {
        const fixture = TestBed.createComponent(RegisterDriverPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            cpf: '12345678909',
            fullName: 'Motorista Oaxis',
            email: 'driver@oaxis.com',
            whatsapp: '42999990000',
            password: '123456',
            confirmPassword: '123456',
        });

        component.submit();

        expect(registerPayload?.cpf).toBe('12345678909');
        expect(navigate).toHaveBeenCalledWith(['/login/verificar-email'], {
            queryParams: { entityId: REGISTER_RESPONSE.id },
        });
    });

    it('should show network message on status 0', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'registerDriver').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 0 })),
        );

        const fixture = TestBed.createComponent(RegisterDriverPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            cpf: '12345678909',
            fullName: 'Motorista Oaxis',
            email: 'driver@oaxis.com',
            whatsapp: '42999990000',
            password: '123456',
            confirmPassword: '123456',
        });

        component.submit();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Sem conexão com o servidor.');
    });
});

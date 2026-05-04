import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { LoginPageComponent } from './login-page.component';

describe('LoginPageComponent', () => {
    let companyPayload: { email: string; password: string } | undefined;
    let driverPayload: { cpf: string; password: string } | undefined;
    const navigate = vi.fn(() => Promise.resolve(true));

    beforeEach(async () => {
        companyPayload = undefined;
        driverPayload = undefined;
        navigate.mockClear();

        const authService = {
            loginCompany: (payload: { email: string; password: string }) => {
                companyPayload = payload;
                return of(undefined);
            },
            loginDriver: (payload: { cpf: string; password: string }) => {
                driverPayload = payload;
                return of(undefined);
            },
        } satisfies Pick<AuthService, 'loginCompany' | 'loginDriver'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [LoginPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: Router, useValue: { navigate } },
            ],
        })
            .overrideComponent(LoginPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should select driver profile and stop loading state', () => {
        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.selectProfile('DRIVER');

        expect(component.profile).toBe('DRIVER');
        expect(component.isDriverSelected).toBe(true);
        expect(component.loading).toBe(false);
    });

    it('should reset selection when going back', () => {
        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.selectProfile('CARRIER');
        component.backToSelection();

        expect(component.profile).toBeNull();
        expect(component.showPassword()).toBe(false);
        expect(component.showDriverPassword()).toBe(false);
    });

    it('should toggle password visibility for both forms', () => {
        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.togglePassword();
        component.toggleDriverPassword();

        expect(component.showPassword()).toBe(true);
        expect(component.showDriverPassword()).toBe(true);
    });

    it('should login company and navigate on success', () => {
        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.companyForm.setValue({
            email: 'contato@oaxis.com',
            password: '1234',
        });

        component.loginCompany();

        expect(companyPayload).toEqual({ email: 'contato@oaxis.com', password: '1234' });
        expect(navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should login driver and navigate on success', () => {
        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.driverForm.setValue({
            cpf: '12345678909',
            password: '1234',
        });

        component.loginDriver();

        expect(driverPayload).toEqual({ cpf: '12345678909', password: '1234' });
        expect(navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should show invalid credentials message for 401', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'loginCompany').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 401 })),
        );

        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.companyForm.setValue({
            email: 'contato@oaxis.com',
            password: '1234',
        });

        component.loginCompany();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith(
            'Credenciais inválidas. Verifique os dados e tente novamente.',
        );
    });

    it('should show backend login status message for 403', async () => {
        const authService = TestBed.inject(AuthService);
        const message = 'Cadastro de motorista aguardando aprovação.';
        vi.spyOn(authService, 'loginDriver').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 403, error: { message } })),
        );

        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.driverForm.setValue({
            cpf: '12345678909',
            password: '1234',
        });

        component.loginDriver();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith(message);
    });

    it('should show validation message returned by backend', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'loginCompany').mockReturnValue(
            throwError(
                () =>
                    new HttpErrorResponse({
                        status: 400,
                        error: { errors: [{ defaultMessage: 'E-mail obrigatório' }] },
                    }),
            ),
        );

        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.companyForm.setValue({
            email: 'contato@oaxis.com',
            password: '1234',
        });

        component.loginCompany();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('E-mail obrigatório');
    });

    it('should show server connection message for network errors', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'loginCompany').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 0 })),
        );

        const fixture = TestBed.createComponent(LoginPageComponent);
        const component = fixture.componentInstance;

        component.companyForm.setValue({
            email: 'contato@oaxis.com',
            password: '1234',
        });

        component.loginCompany();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Sem conexão com o servidor.');
    });
});

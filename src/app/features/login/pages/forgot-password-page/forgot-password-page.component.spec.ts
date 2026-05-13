import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { ForgotPasswordPageComponent } from './forgot-password-page.component';

describe('ForgotPasswordPageComponent', () => {
    let forgotPayload: { email: string; document: string } | undefined;
    const navigate = vi.fn(() => Promise.resolve(true));

    beforeEach(async () => {
        forgotPayload = undefined;
        navigate.mockClear();

        const authService = {
            forgotPassword: (payload: { email: string; document: string }) => {
                forgotPayload = payload;
                return of(undefined);
            },
        } satisfies Pick<AuthService, 'forgotPassword'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [ForgotPasswordPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: Router, useValue: { navigate } },
            ],
        })
            .overrideComponent(ForgotPasswordPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should mark form touched when invalid', () => {
        const fixture = TestBed.createComponent(ForgotPasswordPageComponent);
        const component = fixture.componentInstance;

        component.submit();

        expect(component.form.touched).toBe(true);
        expect(forgotPayload).toBeUndefined();
    });

    it('should submit forgot password and navigate on success', () => {
        const fixture = TestBed.createComponent(ForgotPasswordPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            email: 'contato@oaxis.com',
            document: '12345678000199',
        });

        component.submit();

        expect(forgotPayload).toEqual({
            email: 'contato@oaxis.com',
            document: '12345678000199',
        });
        expect(SwalUtils.showSuccessMessage).toHaveBeenCalled();
        expect(navigate).toHaveBeenCalledWith(['/login/redefinir-senha']);
    });

    it('should show connection error when API is unreachable', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'forgotPassword').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 0 })),
        );

        const fixture = TestBed.createComponent(ForgotPasswordPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            email: 'contato@oaxis.com',
            document: '12345678000199',
        });

        component.submit();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Sem conexão com o servidor.');
    });
});

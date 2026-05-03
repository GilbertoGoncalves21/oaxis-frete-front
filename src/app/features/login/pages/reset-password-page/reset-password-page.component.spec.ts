import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { ResetPasswordRequest } from 'src/app/core/auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { ResetPasswordPageComponent } from './reset-password-page.component';

describe('ResetPasswordPageComponent', () => {
    let resetPayload: ResetPasswordRequest | undefined;
    const navigate = vi.fn(() => Promise.resolve(true));

    beforeEach(async () => {
        resetPayload = undefined;
        navigate.mockClear();

        const authService = {
            resetPassword: (payload: ResetPasswordRequest) => {
                resetPayload = payload;
                return of(undefined);
            },
        } satisfies Pick<AuthService, 'resetPassword'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [ResetPasswordPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: Router, useValue: { navigate } },
            ],
        })
            .overrideComponent(ResetPasswordPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should block submit when passwords do not match', () => {
        const fixture = TestBed.createComponent(ResetPasswordPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            entityId: 'carrier-1',
            code: '123456',
            newPassword: '123456',
            confirmPassword: '654321',
        });

        component.submit();

        expect(resetPayload).toBeUndefined();
        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('As senhas não conferem.');
    });

    it('should submit reset and navigate on success', () => {
        const fixture = TestBed.createComponent(ResetPasswordPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            entityId: 'carrier-1',
            code: '123456',
            newPassword: '123456',
            confirmPassword: '123456',
        });

        component.submit();

        expect(resetPayload?.entityId).toBe('carrier-1');
        expect(navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should show code error message for 400', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'resetPassword').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 400 })),
        );

        const fixture = TestBed.createComponent(ResetPasswordPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            entityId: 'carrier-1',
            code: '123456',
            newPassword: '123456',
            confirmPassword: '123456',
        });

        component.submit();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith(
            'Código inválido, expirado ou senhas não conferem.',
        );
    });
});

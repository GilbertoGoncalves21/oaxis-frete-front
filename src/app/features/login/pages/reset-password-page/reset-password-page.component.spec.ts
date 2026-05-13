import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import {
    ResetPasswordRequest,
    ValidateRecoveryCodeRequest,
} from 'src/app/core/auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { ResetPasswordPageComponent } from './reset-password-page.component';

const RECOVERY_EMAIL_KEY = 'oaxis.pwd-recovery-email';
const RECOVERY_EMAIL = 'contato@oaxis.com';
const VALID_CODE = '123456';

describe('ResetPasswordPageComponent', () => {
    let resetPayload: ResetPasswordRequest | undefined;
    let validatePayload: ValidateRecoveryCodeRequest | undefined;
    const navigate = vi.fn(() => Promise.resolve(true));

    beforeEach(async () => {
        resetPayload = undefined;
        validatePayload = undefined;
        navigate.mockClear();
        sessionStorage.setItem(RECOVERY_EMAIL_KEY, RECOVERY_EMAIL);

        const authService = {
            validateRecoveryCode: (payload: ValidateRecoveryCodeRequest) => {
                validatePayload = payload;
                return of(undefined as void);
            },
            resetPassword: (payload: ResetPasswordRequest) => {
                resetPayload = payload;
                return of(undefined as void);
            },
        } satisfies Pick<AuthService, 'validateRecoveryCode' | 'resetPassword'>;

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
        sessionStorage.removeItem(RECOVERY_EMAIL_KEY);
    });

    it('should validate code and advance to password step', () => {
        const fixture = TestBed.createComponent(ResetPasswordPageComponent);
        const component = fixture.componentInstance;

        component.codeForm.setValue({ code: VALID_CODE });
        component.submitCode();

        expect(validatePayload).toEqual({ email: RECOVERY_EMAIL, code: VALID_CODE });
        expect(component.step()).toBe('password');
    });

    it('should block code submit when recovery email is missing', () => {
        sessionStorage.removeItem(RECOVERY_EMAIL_KEY);

        const fixture = TestBed.createComponent(ResetPasswordPageComponent);
        const component = fixture.componentInstance;

        component.codeForm.setValue({ code: VALID_CODE });
        component.submitCode();

        expect(validatePayload).toBeUndefined();
        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith(
            'Solicite o código pela tela "Esqueci minha senha".',
        );
    });

    it('should block password submit when passwords do not match', () => {
        const fixture = TestBed.createComponent(ResetPasswordPageComponent);
        const component = fixture.componentInstance;

        component.codeForm.setValue({ code: VALID_CODE });
        component.passwordForm.setValue({
            newPassword: '123456',
            confirmPassword: '654321',
        });

        component.submitPassword();

        expect(resetPayload).toBeUndefined();
        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('As senhas não conferem.');
    });

    it('should submit reset and navigate to login on success', () => {
        const fixture = TestBed.createComponent(ResetPasswordPageComponent);
        const component = fixture.componentInstance;

        component.codeForm.setValue({ code: VALID_CODE });
        component.passwordForm.setValue({
            newPassword: '123456',
            confirmPassword: '123456',
        });

        component.submitPassword();

        expect(resetPayload).toEqual({
            email: RECOVERY_EMAIL,
            code: VALID_CODE,
            newPassword: '123456',
            confirmPassword: '123456',
        });
        expect(navigate).toHaveBeenCalledWith(['/login']);
        expect(sessionStorage.getItem(RECOVERY_EMAIL_KEY)).toBeNull();
    });

    it('should show code error message for 400', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'resetPassword').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 400 })),
        );

        const fixture = TestBed.createComponent(ResetPasswordPageComponent);
        const component = fixture.componentInstance;

        component.codeForm.setValue({ code: VALID_CODE });
        component.passwordForm.setValue({
            newPassword: '123456',
            confirmPassword: '123456',
        });

        component.submitPassword();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Código inválido ou expirado.');
    });
});

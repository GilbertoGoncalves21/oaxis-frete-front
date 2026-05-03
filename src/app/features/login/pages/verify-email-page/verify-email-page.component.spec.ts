import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { VerifyEmailPageComponent } from './verify-email-page.component';

describe('VerifyEmailPageComponent', () => {
    let verifyPayload: { entityId: string; code: string } | undefined;
    const navigate = vi.fn(() => Promise.resolve(true));

    beforeEach(async () => {
        verifyPayload = undefined;
        navigate.mockClear();

        const authService = {
            verifyEmail: (payload: { entityId: string; code: string }) => {
                verifyPayload = payload;
                return of(undefined);
            },
        } satisfies Pick<AuthService, 'verifyEmail'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [VerifyEmailPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: Router, useValue: { navigate } },
            ],
        })
            .overrideComponent(VerifyEmailPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should enforce a 6-digit verification code', () => {
        const fixture = TestBed.createComponent(VerifyEmailPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({ entityId: 'carrier-1', code: '12345' });

        expect(component.form.invalid).toBe(true);
    });

    it('should submit verification and navigate on success', () => {
        const fixture = TestBed.createComponent(VerifyEmailPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({ entityId: 'carrier-1', code: '123456' });
        component.submit();

        expect(verifyPayload).toEqual({ entityId: 'carrier-1', code: '123456' });
        expect(navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should show invalid code error for 400', async () => {
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'verifyEmail').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 400 })),
        );

        const fixture = TestBed.createComponent(VerifyEmailPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({ entityId: 'carrier-1', code: '123456' });
        component.submit();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Código inválido ou expirado.');
    });
});

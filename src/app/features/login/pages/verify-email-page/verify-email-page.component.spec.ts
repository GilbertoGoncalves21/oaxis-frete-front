import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { VerifyEmailPageComponent } from './verify-email-page.component';

const QUERY_ENTITY_ID = 'carrier-1';

function activatedRouteMock(entityId: string | null) {
    return {
        snapshot: {
            queryParamMap: {
                get: (key: string) => (key === 'entityId' ? entityId : null),
            },
        },
    };
}

describe('VerifyEmailPageComponent', () => {
    let verifyPayload: { entityId: string; code: string } | undefined;
    const navigate = vi.fn(() => Promise.resolve(true));

    async function setupTestBed(entityId: string | null = QUERY_ENTITY_ID) {
        verifyPayload = undefined;
        navigate.mockClear();

        const authService = {
            verifyEmail: (payload: { entityId: string; code: string }) => {
                verifyPayload = payload;
                return of(undefined as void);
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
                { provide: ActivatedRoute, useValue: activatedRouteMock(entityId) },
            ],
        })
            .overrideComponent(VerifyEmailPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    }

    afterEach(() => {
        vi.restoreAllMocks();
        TestBed.resetTestingModule();
    });

    it('should preload entityId from query params when present', async () => {
        await setupTestBed(QUERY_ENTITY_ID);
        const fixture = TestBed.createComponent(VerifyEmailPageComponent);
        const component = fixture.componentInstance;

        expect(component.form.controls.entityId.value).toBe(QUERY_ENTITY_ID);
        expect(component.hasEntityId()).toBe(true);
    });

    it('should enforce a 6-digit verification code', async () => {
        await setupTestBed(QUERY_ENTITY_ID);
        const fixture = TestBed.createComponent(VerifyEmailPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({ entityId: QUERY_ENTITY_ID, code: '12345' });

        expect(component.form.invalid).toBe(true);
    });

    it('should submit verification and navigate on success', async () => {
        await setupTestBed(QUERY_ENTITY_ID);
        const fixture = TestBed.createComponent(VerifyEmailPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({ entityId: QUERY_ENTITY_ID, code: '123456' });
        component.submit();

        expect(verifyPayload).toEqual({ entityId: QUERY_ENTITY_ID, code: '123456' });
        expect(navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should show invalid code error for 400', async () => {
        await setupTestBed(QUERY_ENTITY_ID);
        const authService = TestBed.inject(AuthService);
        vi.spyOn(authService, 'verifyEmail').mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 400 })),
        );

        const fixture = TestBed.createComponent(VerifyEmailPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({ entityId: QUERY_ENTITY_ID, code: '123456' });
        component.submit();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Código inválido ou expirado.');
    });
});

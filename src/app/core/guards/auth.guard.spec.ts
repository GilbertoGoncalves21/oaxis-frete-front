import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import { AuthService } from '../auth/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
    let isAuthenticated: boolean;
    let createUrlTreeSpy: ReturnType<typeof vi.fn>;
    const fakeUrlTree = new UrlTree();

    beforeEach(() => {
        isAuthenticated = false;
        createUrlTreeSpy = vi.fn(() => fakeUrlTree);

        TestBed.configureTestingModule({
            providers: [
                { provide: AuthService, useValue: { isAuthenticated: () => isAuthenticated } },
                { provide: Router, useValue: { createUrlTree: createUrlTreeSpy } },
            ],
        });
    });

    function runGuard() {
        return TestBed.runInInjectionContext(() =>
            authGuard(
                {} as ActivatedRouteSnapshot,
                {} as RouterStateSnapshot,
            ),
        );
    }

    it('should allow navigation when user is authenticated', () => {
        isAuthenticated = true;
        const result = runGuard();

        expect(result).toBe(true);
        expect(createUrlTreeSpy).not.toHaveBeenCalled();
    });

    it('should redirect to /login when user is not authenticated', () => {
        isAuthenticated = false;
        const result = runGuard();

        expect(createUrlTreeSpy).toHaveBeenCalledWith(['/login']);
        expect(result).toBe(fakeUrlTree);
    });
});

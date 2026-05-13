import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import { AuthService } from '../auth/auth.service';
import { loginGuard } from './login.guard';

describe('loginGuard', () => {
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
            loginGuard(
                {} as ActivatedRouteSnapshot,
                {} as RouterStateSnapshot,
            ),
        );
    }

    it('should allow navigation to login when user is not authenticated', () => {
        isAuthenticated = false;
        const result = runGuard();

        expect(result).toBe(true);
        expect(createUrlTreeSpy).not.toHaveBeenCalled();
    });

    it('should redirect to /home when user is already authenticated', () => {
        isAuthenticated = true;
        const result = runGuard();

        expect(createUrlTreeSpy).toHaveBeenCalledWith(['/home']);
        expect(result).toBe(fakeUrlTree);
    });
});

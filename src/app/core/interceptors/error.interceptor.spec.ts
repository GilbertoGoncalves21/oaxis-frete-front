import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '../auth/auth.service';
import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
    let http: HttpClient;
    let httpTestingController: HttpTestingController;
    let logout: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        logout = vi.fn();

        TestBed.configureTestingModule({
            providers: [
                { provide: AuthService, useValue: { logout } },
                provideHttpClient(withInterceptors([errorInterceptor])),
                provideHttpClientTesting(),
            ],
        });

        http = TestBed.inject(HttpClient);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should not logout when auth endpoints return 401', () => {
        http.post('/v1/auth/login/company', {}).subscribe({ error: () => undefined });

        httpTestingController.expectOne('/v1/auth/login/company').flush(
            { message: 'Credenciais inválidas.' },
            { status: 401, statusText: 'Unauthorized' },
        );

        expect(logout).not.toHaveBeenCalled();
    });

    it('should logout when protected endpoints return 401', () => {
        http.get('/api/freights').subscribe({ error: () => undefined });

        httpTestingController.expectOne('/api/freights').flush(
            { message: 'Token ausente ou inválido' },
            { status: 401, statusText: 'Unauthorized' },
        );

        expect(logout).toHaveBeenCalledTimes(1);
    });
});

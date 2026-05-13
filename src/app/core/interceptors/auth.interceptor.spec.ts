import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
    let http: HttpClient;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(withInterceptors([authInterceptor])),
                provideHttpClientTesting(),
            ],
        });

        http = TestBed.inject(HttpClient);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should add withCredentials to outgoing requests', () => {
        http.get('/api/me').subscribe();

        const req = httpTestingController.expectOne('/api/me');
        expect(req.request.withCredentials).toBe(true);
        req.flush({});
    });

    it('should preserve withCredentials when already set', () => {
        http.get('/api/me', { withCredentials: true }).subscribe();

        const req = httpTestingController.expectOne('/api/me');
        expect(req.request.withCredentials).toBe(true);
        req.flush({});
    });
});

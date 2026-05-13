import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import {
    CarrierRegisterRequest,
    CarrierRegisterResponse,
    DriverRegisterRequest,
    DriverRegisterResponse,
    LoginResponse,
    UserSession,
} from './models/auth.model';

const AUTH_BASE = `${environment.apiUrl}/v1/auth`;
const API_BASE = `${environment.apiUrl}/api`;

const CARRIER_SESSION: UserSession = {
    id: 'carrier-1',
    name: 'Carrier User',
    email: 'carrier@oaxis.com',
    role: 'CARRIER',
    accountType: 'COMPANY',
    companyId: 'company-1',
};

const LOGIN_RESPONSE: LoginResponse = { user: CARRIER_SESSION };

describe('AuthService', () => {
    let service: AuthService;
    let httpTestingController: HttpTestingController;
    let navigate: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        navigate = vi.fn();

        TestBed.configureTestingModule({
            providers: [
                AuthService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: Router, useValue: { navigate } },
            ],
        });

        service = TestBed.inject(AuthService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should start with no current user and not authenticated', () => {
        expect(service.currentUser()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);
    });

    it('should populate currentUser on successful checkSession', () => {
        let completed = false;
        service.checkSession().subscribe(() => {
            completed = true;
        });

        const req = httpTestingController.expectOne(`${AUTH_BASE}/me`);
        expect(req.request.method).toBe('GET');
        expect(req.request.withCredentials).toBe(true);
        req.flush(LOGIN_RESPONSE);

        expect(completed).toBe(true);
        expect(service.currentUser()).toEqual(CARRIER_SESSION);
        expect(service.isAuthenticated()).toBe(true);
    });

    it('should swallow checkSession errors and keep user null', () => {
        let completed = false;
        service.checkSession().subscribe(() => {
            completed = true;
        });

        httpTestingController.expectOne(`${AUTH_BASE}/me`).flush(
            null,
            { status: 401, statusText: 'Unauthorized' },
        );

        expect(completed).toBe(true);
        expect(service.currentUser()).toBeNull();
    });

    it('should set current user after loginCompany', () => {
        service.loginCompany({ email: 'a@b.com', password: 'pwd' }).subscribe();

        const req = httpTestingController.expectOne(`${AUTH_BASE}/login/company`);
        expect(req.request.method).toBe('POST');
        expect(req.request.withCredentials).toBe(true);
        req.flush(LOGIN_RESPONSE);

        expect(service.currentUser()).toEqual(CARRIER_SESSION);
        expect(service.isAuthenticated()).toBe(true);
    });

    it('should set current user after loginDriver', () => {
        service.loginDriver({ cpf: '12345678909', password: 'pwd' }).subscribe();

        const req = httpTestingController.expectOne(`${AUTH_BASE}/login/driver`);
        expect(req.request.method).toBe('POST');
        req.flush(LOGIN_RESPONSE);

        expect(service.currentUser()).toEqual(CARRIER_SESSION);
    });

    it('should POST registerCarrier and return the response', () => {
        const request: CarrierRegisterRequest = {
            cnpj: '12345678000199',
            legalName: 'Oaxis',
            email: 'a@b.com',
            password: '123456',
            confirmPassword: '123456',
        };
        const response: CarrierRegisterResponse = {
            id: 'carrier-1',
            cnpj: request.cnpj,
            legalName: request.legalName,
            email: request.email,
            isAdmin: false,
            status: 'PENDING',
            createdAt: '2026-05-01T00:00:00Z',
        };

        let received: CarrierRegisterResponse | undefined;
        service.registerCarrier(request).subscribe((r) => (received = r));

        const req = httpTestingController.expectOne(`${AUTH_BASE}/register/company`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(request);
        req.flush(response);

        expect(received).toEqual(response);
    });

    it('should POST registerDriver and return the response', () => {
        const request: DriverRegisterRequest = {
            cpf: '12345678909',
            fullName: 'Motorista',
            email: 'd@b.com',
            password: '123456',
            confirmPassword: '123456',
        };
        const response: DriverRegisterResponse = {
            id: 'driver-1',
            cpf: request.cpf,
            fullName: request.fullName,
            email: request.email,
            status: 'PENDING',
            createdAt: '2026-05-01T00:00:00Z',
        };

        let received: DriverRegisterResponse | undefined;
        service.registerDriver(request).subscribe((r) => (received = r));

        const req = httpTestingController.expectOne(`${AUTH_BASE}/register/driver`);
        expect(req.request.method).toBe('POST');
        req.flush(response);

        expect(received).toEqual(response);
    });

    it('should POST verifyEmail', () => {
        service.verifyEmail({ entityId: 'x', code: '123456' }).subscribe();

        const req = httpTestingController.expectOne(`${AUTH_BASE}/verify-email`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual({ entityId: 'x', code: '123456' });
        req.flush({});
    });

    it('should POST forgotPassword', () => {
        service.forgotPassword({ email: 'a@b.com', document: '12345678000199' }).subscribe();

        const req = httpTestingController.expectOne(`${AUTH_BASE}/forgot-password`);
        expect(req.request.method).toBe('POST');
        req.flush({});
    });

    it('should POST validateRecoveryCode', () => {
        service.validateRecoveryCode({ email: 'a@b.com', code: '123456' }).subscribe();

        const req = httpTestingController.expectOne(`${AUTH_BASE}/validate-recovery-code`);
        expect(req.request.method).toBe('POST');
        req.flush({});
    });

    it('should POST resetPassword', () => {
        service
            .resetPassword({
                email: 'a@b.com',
                code: '123456',
                newPassword: 'new123',
                confirmPassword: 'new123',
            })
            .subscribe();

        const req = httpTestingController.expectOne(`${AUTH_BASE}/reset-password`);
        expect(req.request.method).toBe('POST');
        req.flush({});
    });

    it('should PATCH carrier password when changePassword is called with carrier type', () => {
        service
            .changePassword(
                { currentPassword: 'old', newPassword: 'new123', confirmPassword: 'new123' },
                'carrier',
            )
            .subscribe();

        const req = httpTestingController.expectOne(`${API_BASE}/carriers/me/password`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.withCredentials).toBe(true);
        req.flush({});
    });

    it('should PATCH driver password when changePassword is called with driver type', () => {
        service
            .changePassword(
                { currentPassword: 'old', newPassword: 'new123', confirmPassword: 'new123' },
                'driver',
            )
            .subscribe();

        const req = httpTestingController.expectOne(`${API_BASE}/drivers/me/password`);
        expect(req.request.method).toBe('PATCH');
        req.flush({});
    });

    it('should clear current user and navigate to /login on logout', () => {
        // arrange: log in first
        service.loginCompany({ email: 'a@b.com', password: 'pwd' }).subscribe();
        httpTestingController.expectOne(`${AUTH_BASE}/login/company`).flush(LOGIN_RESPONSE);
        expect(service.isAuthenticated()).toBe(true);

        service.logout();

        // assert: current user cleared, navigation requested
        expect(service.currentUser()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);
        expect(navigate).toHaveBeenCalledWith(['/login']);

        // and a fire-and-forget POST is issued (we flush so HttpTestingController is happy)
        httpTestingController.expectOne(`${AUTH_BASE}/logout`).flush({});
    });
});

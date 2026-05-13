import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { DashboardService } from './dashboard.service';

const DASHBOARD_BASE = `${environment.apiUrl}/api/dashboard`;

describe('DashboardService', () => {
    let service: DashboardService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [DashboardService, provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(DashboardService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should GET the carrier dashboard', () => {
        service.getCarrierDashboard().subscribe();

        const req = httpTestingController.expectOne(`${DASHBOARD_BASE}/carrier`);
        expect(req.request.method).toBe('GET');
        expect(req.request.withCredentials).toBe(true);
        req.flush({});
    });

    it('should GET the driver dashboard', () => {
        service.getDriverDashboard().subscribe();

        const req = httpTestingController.expectOne(`${DASHBOARD_BASE}/driver`);
        expect(req.request.method).toBe('GET');
        req.flush({});
    });

    it('should GET the admin dashboard', () => {
        service.getAdminDashboard().subscribe();

        const req = httpTestingController.expectOne(`${DASHBOARD_BASE}/admin`);
        expect(req.request.method).toBe('GET');
        req.flush({});
    });
});

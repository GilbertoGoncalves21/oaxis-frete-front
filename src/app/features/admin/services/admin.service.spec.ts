import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { CarrierResponse } from '../models/carrier-admin.model';
import { DriverResponse } from '../models/driver-admin.model';
import { SpringPageResponse } from '../../freights/models/freight.model';
import { AdminService } from './admin.service';

const ADMIN_BASE = `${environment.apiUrl}/api/admin`;

describe('AdminService', () => {
    let service: AdminService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [AdminService, provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(AdminService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should list carriers with pagination params and normalize the response', () => {
        const page: SpringPageResponse<CarrierResponse> = {
            content: [],
            totalElements: 0,
            totalPages: 0,
            size: 20,
            number: 0,
        };

        service.listCarriers(0, 20).subscribe((res) => {
            expect(res.content).toEqual([]);
            expect(res.size).toBe(20);
        });

        const req = httpTestingController.expectOne(
            (r) =>
                r.url === `${ADMIN_BASE}/carriers` &&
                r.params.get('page') === '0' &&
                r.params.get('size') === '20',
        );
        expect(req.request.method).toBe('GET');
        expect(req.request.withCredentials).toBe(true);
        req.flush(page);
    });

    it('should PATCH carrier status', () => {
        service.updateCarrierStatus('carrier-1', 'ACTIVE').subscribe();

        const req = httpTestingController.expectOne(`${ADMIN_BASE}/carriers/carrier-1/status`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual({ status: 'ACTIVE' });
        req.flush({});
    });

    it('should PUT carrier update', () => {
        service
            .updateCarrier('carrier-1', {
                legalName: 'Oaxis',
                tradeName: 'Oaxis',
                email: 'a@b.com',
                whatsapp: '42999990000',
            })
            .subscribe();

        const req = httpTestingController.expectOne(`${ADMIN_BASE}/carriers/carrier-1`);
        expect(req.request.method).toBe('PUT');
        expect(req.request.withCredentials).toBe(true);
        req.flush({});
    });

    it('should list drivers with pagination params', () => {
        const page: SpringPageResponse<DriverResponse> = {
            content: [],
            totalElements: 0,
            totalPages: 0,
            size: 20,
            number: 0,
        };

        service.listDrivers().subscribe((res) => {
            expect(res.content).toEqual([]);
        });

        const req = httpTestingController.expectOne(
            (r) =>
                r.url === `${ADMIN_BASE}/drivers` &&
                r.params.get('page') === '0' &&
                r.params.get('size') === '20',
        );
        expect(req.request.method).toBe('GET');
        req.flush(page);
    });

    it('should PATCH driver approve', () => {
        service.approveDriver('driver-1').subscribe();

        const req = httpTestingController.expectOne(`${ADMIN_BASE}/drivers/driver-1/approve`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual({});
        req.flush({});
    });

    it('should PATCH driver reject', () => {
        service.rejectDriver('driver-1').subscribe();

        const req = httpTestingController.expectOne(`${ADMIN_BASE}/drivers/driver-1/reject`);
        expect(req.request.method).toBe('PATCH');
        req.flush({});
    });

    it('should PATCH driver status', () => {
        service.updateDriverStatus('driver-1', 'APPROVED').subscribe();

        const req = httpTestingController.expectOne(`${ADMIN_BASE}/drivers/driver-1/status`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual({ status: 'APPROVED' });
        req.flush({});
    });
});

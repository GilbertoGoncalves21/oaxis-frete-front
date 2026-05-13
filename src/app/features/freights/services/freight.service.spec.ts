import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import {
    FreightRequest,
    FreightSummaryResponse,
    SpringPageResponse,
} from '../models/freight.model';
import { FreightService } from './freight.service';

const FREIGHTS_BASE = `${environment.apiUrl}/api/freights`;

const FREIGHT_REQUEST: FreightRequest = {
    originLocation: 'Curitiba - PR',
    destinationLocation: 'São Paulo - SP',
    requiresTracker: false,
    requiresVerifiedDriver: false,
    negotiable: false,
    tollIncluded: false,
    additionalContacts: [],
};

function emptyPage(): SpringPageResponse<FreightSummaryResponse> {
    return { content: [], totalElements: 0, totalPages: 0, size: 10, number: 0 };
}

describe('FreightService', () => {
    let service: FreightService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [FreightService, provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(FreightService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should GET published freights with pagination params', () => {
        service.listPublished(0, 10).subscribe();

        const req = httpTestingController.expectOne(
            (r) =>
                r.url === FREIGHTS_BASE &&
                r.params.get('page') === '0' &&
                r.params.get('size') === '10',
        );
        expect(req.request.method).toBe('GET');
        expect(req.request.withCredentials).toBe(true);
        expect(req.request.params.has('userLatitude')).toBe(false);
        req.flush(emptyPage());
    });

    it('should append location params to published freights when location is provided', () => {
        service.listPublished(0, 10, { latitude: -25.4, longitude: -49.27 }).subscribe();

        const req = httpTestingController.expectOne(
            (r) =>
                r.url === FREIGHTS_BASE &&
                r.params.get('userLatitude') === '-25.4' &&
                r.params.get('userLongitude') === '-49.27',
        );
        req.flush(emptyPage());
    });

    it('should GET all freights', () => {
        service.listAll().subscribe();

        const req = httpTestingController.expectOne(
            (r) => r.url === `${FREIGHTS_BASE}/all` && r.params.get('page') === '0',
        );
        expect(req.request.method).toBe('GET');
        req.flush(emptyPage());
    });

    it('should GET my freights', () => {
        service.listMine().subscribe();

        const req = httpTestingController.expectOne(
            (r) => r.url === `${FREIGHTS_BASE}/mine`,
        );
        expect(req.request.method).toBe('GET');
        req.flush(emptyPage());
    });

    it('should GET assigned freights', () => {
        service.listAssigned().subscribe();

        const req = httpTestingController.expectOne(
            (r) => r.url === `${FREIGHTS_BASE}/assigned`,
        );
        expect(req.request.method).toBe('GET');
        req.flush(emptyPage());
    });

    it('should GET freight by id', () => {
        service.getById('freight-1').subscribe();

        const req = httpTestingController.expectOne(`${FREIGHTS_BASE}/freight-1`);
        expect(req.request.method).toBe('GET');
        req.flush({});
    });

    it('should POST a new freight', () => {
        service.create(FREIGHT_REQUEST).subscribe();

        const req = httpTestingController.expectOne(FREIGHTS_BASE);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(FREIGHT_REQUEST);
        req.flush({});
    });

    it('should PUT a freight update', () => {
        service.update('freight-1', FREIGHT_REQUEST).subscribe();

        const req = httpTestingController.expectOne(`${FREIGHTS_BASE}/freight-1`);
        expect(req.request.method).toBe('PUT');
        req.flush({});
    });

    it('should PATCH publish on a freight', () => {
        service.publish('freight-1').subscribe();

        const req = httpTestingController.expectOne(`${FREIGHTS_BASE}/freight-1/publish`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual({});
        req.flush({});
    });

    it('should PATCH cancel on a freight', () => {
        service.cancel('freight-1').subscribe();

        const req = httpTestingController.expectOne(`${FREIGHTS_BASE}/freight-1/cancel`);
        expect(req.request.method).toBe('PATCH');
        req.flush({});
    });

    it('should PATCH status without driver CPF when not provided', () => {
        service.updateStatus('freight-1', 'PUBLISHED').subscribe();

        const req = httpTestingController.expectOne(`${FREIGHTS_BASE}/freight-1/status`);
        expect(req.request.body).toEqual({ status: 'PUBLISHED' });
        req.flush({});
    });

    it('should PATCH status with driver CPF when provided', () => {
        service.updateStatus('freight-1', 'ACCEPTED', '12345678909').subscribe();

        const req = httpTestingController.expectOne(`${FREIGHTS_BASE}/freight-1/status`);
        expect(req.request.body).toEqual({ status: 'ACCEPTED', driverCpf: '12345678909' });
        req.flush({});
    });
});

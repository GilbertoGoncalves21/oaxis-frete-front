import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import {
    CarrierProfileResponse,
    CarrierProfileUpdateRequest,
    DriverProfileResponse,
    DriverProfileUpdateRequest,
    ProfileService,
} from './profile.service';

const CARRIER_ENDPOINT = `${environment.apiUrl}/api/carriers/me`;
const DRIVER_ENDPOINT = `${environment.apiUrl}/api/drivers/me`;

const CARRIER_PROFILE: CarrierProfileResponse = {
    id: 'carrier-1',
    cnpj: '12345678000199',
    legalName: 'Oaxis Transportes',
    tradeName: 'Oaxis',
    email: 'contato@oaxis.com',
    whatsapp: '42999990000',
    isAdmin: false,
    createdAt: '2026-05-01T00:00:00Z',
};

const DRIVER_PROFILE: DriverProfileResponse = {
    id: 'driver-1',
    cpf: '12345678909',
    fullName: 'Motorista',
    email: 'driver@oaxis.com',
    whatsapp: '42999990000',
    status: 'ACTIVE',
    createdAt: '2026-05-01T00:00:00Z',
};

describe('ProfileService', () => {
    let service: ProfileService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [ProfileService, provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(ProfileService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should GET carrier profile', () => {
        let received: CarrierProfileResponse | undefined;
        service.getCarrierProfile().subscribe((p) => (received = p));

        const req = httpTestingController.expectOne(CARRIER_ENDPOINT);
        expect(req.request.method).toBe('GET');
        expect(req.request.withCredentials).toBe(true);
        req.flush(CARRIER_PROFILE);

        expect(received).toEqual(CARRIER_PROFILE);
    });

    it('should PUT carrier profile update', () => {
        const request: CarrierProfileUpdateRequest = {
            legalName: 'Oaxis Transportes',
            tradeName: 'Oaxis',
            email: 'contato@oaxis.com',
            whatsapp: '42999990000',
        };

        service.updateCarrierProfile(request).subscribe();

        const req = httpTestingController.expectOne(CARRIER_ENDPOINT);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(request);
        req.flush(CARRIER_PROFILE);
    });

    it('should GET driver profile', () => {
        let received: DriverProfileResponse | undefined;
        service.getDriverProfile().subscribe((p) => (received = p));

        const req = httpTestingController.expectOne(DRIVER_ENDPOINT);
        expect(req.request.method).toBe('GET');
        req.flush(DRIVER_PROFILE);

        expect(received).toEqual(DRIVER_PROFILE);
    });

    it('should PUT driver profile update', () => {
        const request: DriverProfileUpdateRequest = {
            fullName: 'Motorista',
            email: 'driver@oaxis.com',
            whatsapp: '42999990000',
        };

        service.updateDriverProfile(request).subscribe();

        const req = httpTestingController.expectOne(DRIVER_ENDPOINT);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(request);
        req.flush(DRIVER_PROFILE);
    });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import {
    ComplaintCreateRequest,
    ComplaintReplyRequest,
    ComplaintResponse,
} from '../models/complaint.model';
import { COMPLAINT_ENDPOINTS } from '../models/complaint.endpoints';
import { ComplaintService } from './complaint.service';
import { SpringPageResponse } from '../../freights/models/freight.model';

const CREATE_URL = `${environment.apiUrl}${COMPLAINT_ENDPOINTS.CREATE}`;
const LIST_MINE_URL = `${environment.apiUrl}${COMPLAINT_ENDPOINTS.LIST_MINE}`;
const LIST_ADMIN_URL = `${environment.apiUrl}${COMPLAINT_ENDPOINTS.LIST_ADMIN}`;

const COMPLAINT: ComplaintResponse = {
    id: 'complaint-1',
    category: 'COMPLAINT',
    requesterType: 'CARRIER',
    requesterId: 'carrier-1',
    requesterName: 'Oaxis',
    subject: 'subject',
    message: 'message',
    status: 'OPEN',
};

describe('ComplaintService', () => {
    let service: ComplaintService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [ComplaintService, provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(ComplaintService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should POST a new complaint', () => {
        const request: ComplaintCreateRequest = {
            category: 'COMPLAINT',
            subject: 'subject',
            message: 'message',
        };

        service.create(request).subscribe();

        const req = httpTestingController.expectOne(CREATE_URL);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(request);
        expect(req.request.withCredentials).toBe(true);
        req.flush(COMPLAINT);
    });

    it('should list my complaints with pagination params', () => {
        const page: SpringPageResponse<ComplaintResponse> = {
            content: [COMPLAINT],
            totalElements: 1,
            totalPages: 1,
            size: 20,
            number: 0,
        };

        service.listMine().subscribe((res) => {
            expect(res.content).toEqual([COMPLAINT]);
            expect(res.totalElements).toBe(1);
        });

        const req = httpTestingController.expectOne(
            (r) =>
                r.url === LIST_MINE_URL &&
                r.params.get('page') === '0' &&
                r.params.get('size') === '20',
        );
        req.flush(page);
    });

    it('should list admin complaints with pagination params', () => {
        const page: SpringPageResponse<ComplaintResponse> = {
            content: [],
            totalElements: 0,
            totalPages: 0,
            size: 20,
            number: 0,
        };

        service.listAdmin(1, 50).subscribe();

        const req = httpTestingController.expectOne(
            (r) =>
                r.url === LIST_ADMIN_URL &&
                r.params.get('page') === '1' &&
                r.params.get('size') === '50',
        );
        req.flush(page);
    });

    it('should PATCH a reply to a complaint', () => {
        const request: ComplaintReplyRequest = { response: 'thanks!' };

        service.reply('complaint-1', request).subscribe();

        const req = httpTestingController.expectOne(
            `${environment.apiUrl}${COMPLAINT_ENDPOINTS.REPLY('complaint-1')}`,
        );
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual(request);
        req.flush(COMPLAINT);
    });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { ContactLookupService } from './contact-lookup.service';
import { ContactOption } from './contact-lookup.model';

const CONTACTS_ENDPOINT = `${environment.apiUrl}/api/contacts`;

describe('ContactLookupService', () => {
    let httpTestingController: HttpTestingController;
    let service: ContactLookupService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                ContactLookupService,
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        });

        httpTestingController = TestBed.inject(HttpTestingController);
        service = TestBed.inject(ContactLookupService);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should request contacts with credentials', () => {
        const expected: ContactOption[] = [
            { id: '1', name: 'Oaxis', whatsapp: '42999990000', mainContact: true },
        ];

        let received: ContactOption[] = [];
        service.list().subscribe((items) => {
            received = items;
        });

        const req = httpTestingController.expectOne(CONTACTS_ENDPOINT);
        expect(req.request.method).toBe('GET');
        expect(req.request.withCredentials).toBe(true);
        req.flush(expected);

        expect(received).toEqual(expected);
    });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { ContactRequest, ContactResponse } from '../models/contact.model';
import { ContactService } from './contact.service';

const CONTACTS_ENDPOINT = `${environment.apiUrl}/api/contacts`;

const CONTACT: ContactResponse = {
    id: 'contact-1',
    name: 'Oaxis',
    whatsapp: '42999990000',
    mainContact: false,
    createdAt: '2026-05-01T00:00:00Z',
};

const CONTACT_REQUEST: ContactRequest = {
    name: 'Oaxis',
    whatsapp: '42999990000',
    mainContact: false,
};

describe('ContactService', () => {
    let service: ContactService;
    let httpTestingController: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [ContactService, provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(ContactService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should GET the contacts list', () => {
        service.list().subscribe();

        const req = httpTestingController.expectOne(CONTACTS_ENDPOINT);
        expect(req.request.method).toBe('GET');
        expect(req.request.withCredentials).toBe(true);
        req.flush([CONTACT]);
    });

    it('should POST a new contact', () => {
        service.create(CONTACT_REQUEST).subscribe();

        const req = httpTestingController.expectOne(CONTACTS_ENDPOINT);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(CONTACT_REQUEST);
        req.flush(CONTACT);
    });

    it('should PUT an existing contact', () => {
        service.update('contact-1', CONTACT_REQUEST).subscribe();

        const req = httpTestingController.expectOne(`${CONTACTS_ENDPOINT}/contact-1`);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(CONTACT_REQUEST);
        req.flush(CONTACT);
    });

    it('should DELETE a contact', () => {
        service.delete('contact-1').subscribe();

        const req = httpTestingController.expectOne(`${CONTACTS_ENDPOINT}/contact-1`);
        expect(req.request.method).toBe('DELETE');
        req.flush(null);
    });

    it('should PATCH set-main on a contact', () => {
        service.setMain('contact-1').subscribe();

        const req = httpTestingController.expectOne(`${CONTACTS_ENDPOINT}/contact-1/set-main`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual({});
        req.flush(CONTACT);
    });
});

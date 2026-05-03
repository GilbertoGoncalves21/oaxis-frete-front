import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { Observable, of } from 'rxjs';

import { CityService } from 'src/app/core/services/city.service';
import { ContactOption } from 'src/app/core/services/contact-lookup.model';
import { ContactLookupService } from 'src/app/core/services/contact-lookup.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { FreightRequest, FreightResponse } from '../../models/freight.model';
import { FreightService } from '../../services/freight.service';
import { FreightFormPageComponent } from './freight-form-page.component';

const FREIGHT_ID = 'freight-1';
const FREIGHT_CODE = 'FRT-0001';
const CARRIER_ID = 'carrier-1';
const CARRIER_NAME = 'Transportadora Oaxis';
const ORIGIN_LOCATION = 'Sao Paulo - SP';
const PICKUP_DATE = '2026-05-02';
const DESTINATION_LOCATION = 'Rio de Janeiro - RJ';
const CARGO_TYPE = 'Alimentos';
const PRIMARY_CONTACT: ContactOption = {
    id: 'contact-1',
    name: 'Ana Operacoes',
    whatsapp: '+55 (11) 99999-0001',
    email: 'ana@oaxis.test',
    mainContact: true,
    jobTitle: 'Operacoes',
};
const ADDITIONAL_CONTACT: ContactOption = {
    id: 'contact-2',
    name: 'Bruno Financeiro',
    whatsapp: '+55 (11) 99999-0002',
    mainContact: false,
    jobTitle: 'Financeiro',
};

describe('FreightFormPageComponent', () => {
    let createdFreightRequest: FreightRequest | undefined;

    beforeEach(async () => {
        createdFreightRequest = undefined;

        const freightResponse: FreightResponse = {
            id: FREIGHT_ID,
            code: FREIGHT_CODE,
            carrierId: CARRIER_ID,
            carrierName: CARRIER_NAME,
            originLocation: ORIGIN_LOCATION,
            destinationLocation: DESTINATION_LOCATION,
            requiresTracker: false,
            requiresVerifiedDriver: false,
            negotiable: false,
            tollIncluded: false,
            status: 'DRAFT',
            currentDriverAssigned: false,
            additionalContacts: [],
        };

        const freightService = {
            getById: (_id: string): Observable<FreightResponse> => of(freightResponse),
            create: (request: FreightRequest): Observable<FreightResponse> => {
                createdFreightRequest = request;
                return of(freightResponse);
            },
            update: (_id: string, request: FreightRequest): Observable<FreightResponse> => {
                createdFreightRequest = request;
                return of(freightResponse);
            },
        } satisfies Pick<FreightService, 'getById' | 'create' | 'update'>;

        const cityService = {
            search: (_query: string) => of([]),
        } satisfies Pick<CityService, 'search'>;

        const contactLookupService = {
            list: (): Observable<ContactOption[]> => of([PRIMARY_CONTACT, ADDITIONAL_CONTACT]),
        } satisfies Pick<ContactLookupService, 'list'>;

        const router = {
            navigate: vi.fn((): Promise<boolean> => Promise.resolve(true)),
        };

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation((): void => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation((): void => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation((): void => undefined);

        await TestBed.configureTestingModule({
            imports: [FreightFormPageComponent],
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { paramMap: convertToParamMap({}) } },
                },
                { provide: Router, useValue: router },
                { provide: FreightService, useValue: freightService },
                { provide: CityService, useValue: cityService },
                { provide: ContactLookupService, useValue: contactLookupService },
            ],
        })
            .overrideComponent(FreightFormPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should create freight with location fields in the API contract', () => {
        const fixture = TestBed.createComponent(FreightFormPageComponent);
        const component = fixture.componentInstance;

        component.form.patchValue({
            originLocation: ORIGIN_LOCATION,
            pickupDate: PICKUP_DATE,
            destinationLocation: DESTINATION_LOCATION,
            cargoType: CARGO_TYPE,
        });

        component.submit();

        if (!createdFreightRequest) {
            throw new Error('Freight request was not captured.');
        }

        expect(createdFreightRequest).toMatchObject({
            originLocation: ORIGIN_LOCATION,
            destinationLocation: DESTINATION_LOCATION,
            cargoType: CARGO_TYPE,
            additionalContacts: [],
        });
    });

    it('should map selected contacts to freight responsible contacts', () => {
        const fixture = TestBed.createComponent(FreightFormPageComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.toggleContact(ADDITIONAL_CONTACT);
        component.form.patchValue({
            originLocation: ORIGIN_LOCATION,
            pickupDate: PICKUP_DATE,
            destinationLocation: DESTINATION_LOCATION,
            cargoType: CARGO_TYPE,
        });

        component.submit();

        if (!createdFreightRequest) {
            throw new Error('Freight request was not captured.');
        }

        expect(createdFreightRequest).toMatchObject({
            responsibleName: PRIMARY_CONTACT.name,
            responsibleEmail: PRIMARY_CONTACT.email,
            responsibleJobTitle: PRIMARY_CONTACT.jobTitle,
            responsibleWhatsapp: '11999990001',
            additionalContacts: [
                {
                    name: ADDITIONAL_CONTACT.name,
                    jobTitle: ADDITIONAL_CONTACT.jobTitle,
                    whatsapp: '11999990002',
                },
            ],
        });
    });
});

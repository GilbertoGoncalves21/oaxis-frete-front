import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { CityService } from './city.service';

const CITY_ENDPOINT = `${environment.apiUrl}/api/locations/cities`;

describe('CityService', () => {
    let httpTestingController: HttpTestingController;
    let service: CityService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [CityService, provideHttpClient(), provideHttpClientTesting()],
        });

        httpTestingController = TestBed.inject(HttpTestingController);
        service = TestBed.inject(CityService);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should search cities using Cidade - UF labels', () => {
        let labels: string[] = [];

        service.search('sao').subscribe((cities) => {
            labels = cities.map((city) => city.label);
        });

        const request = httpTestingController.expectOne(
            (httpRequest) =>
                httpRequest.url === CITY_ENDPOINT && httpRequest.params.get('query') === 'sao',
        );
        expect(request.request.withCredentials).toBe(true);
        request.flush([
            {
                city: 'São Paulo',
                label: 'São Paulo - SP',
                state: 'SP',
            },
        ]);

        expect(labels).toEqual(['São Paulo - SP']);
    });

    it('should not request cities for short queries', () => {
        let labels: string[] = ['pending'];

        service.search('s').subscribe((cities) => {
            labels = cities.map((city) => city.label);
        });

        httpTestingController.expectNone(CITY_ENDPOINT);
        expect(labels).toEqual([]);
    });
});

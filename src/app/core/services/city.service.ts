import { HttpClient } from '@angular/common/http';
import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CityOption } from './city.model';

const MINIMUM_CITY_SEARCH_LENGTH = 2;

@Injectable({ providedIn: 'root' })
export class CityService {
    private readonly httpClient = inject(HttpClient);
    private readonly endpoint = `${environment.apiUrl}/api/locations/cities`;

    search(query: string): Observable<CityOption[]> {
        const trimmedQuery = query.trim();

        if (trimmedQuery.length < MINIMUM_CITY_SEARCH_LENGTH) {
            return of([]);
        }

        const params = new HttpParams().set('query', trimmedQuery);
        return this.httpClient.get<CityOption[]>(this.endpoint, { params, withCredentials: true });
    }
}

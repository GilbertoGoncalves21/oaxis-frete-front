import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ContactOption } from './contact-lookup.model';

@Injectable({ providedIn: 'root' })
export class ContactLookupService {
    private readonly httpClient = inject(HttpClient);
    private readonly endpoint = `${environment.apiUrl}/api/contacts`;

    list(): Observable<ContactOption[]> {
        return this.httpClient.get<ContactOption[]>(this.endpoint, { withCredentials: true });
    }
}

import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ContactRequest, ContactResponse } from '../models/contact.model';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/contacts`;

  list(): Observable<ContactResponse[]> {
    return this.http.get<ContactResponse[]>(this.base, { withCredentials: true });
  }

  create(req: ContactRequest): Observable<ContactResponse> {
    return this.http.post<ContactResponse>(this.base, req, { withCredentials: true });
  }

  update(id: string, req: ContactRequest): Observable<ContactResponse> {
    return this.http.put<ContactResponse>(`${this.base}/${id}`, req, { withCredentials: true });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`, { withCredentials: true });
  }

  setMain(id: string): Observable<ContactResponse> {
    return this.http.patch<ContactResponse>(`${this.base}/${id}/set-main`, {}, { withCredentials: true });
  }
}

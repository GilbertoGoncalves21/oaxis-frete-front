import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { normalizePageResponse, PageResponse, SpringPageResponse } from '../../freights/models/freight.model';
import {
  ComplaintCreateRequest,
  ComplaintReplyRequest,
  ComplaintResponse,
} from '../models/complaint.model';

@Injectable({ providedIn: 'root' })
export class ComplaintService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  create(request: ComplaintCreateRequest): Observable<ComplaintResponse> {
    return this.http.post<ComplaintResponse>(`${this.base}/api/complaints`, request, {
      withCredentials: true,
    });
  }

  listMine(page = 0, size = 20): Observable<PageResponse<ComplaintResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http
      .get<SpringPageResponse<ComplaintResponse>>(`${this.base}/api/complaints/me`, {
        params,
        withCredentials: true,
      })
      .pipe(map(normalizePageResponse));
  }

  listAdmin(page = 0, size = 20): Observable<PageResponse<ComplaintResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http
      .get<SpringPageResponse<ComplaintResponse>>(`${this.base}/api/admin/complaints`, {
        params,
        withCredentials: true,
      })
      .pipe(map(normalizePageResponse));
  }

  reply(id: string, request: ComplaintReplyRequest): Observable<ComplaintResponse> {
    return this.http.patch<ComplaintResponse>(
      `${this.base}/api/admin/complaints/${id}/reply`,
      request,
      { withCredentials: true },
    );
  }
}

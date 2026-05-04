import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  FreightRequest,
  FreightResponse,
  FreightStatus,
  PageResponse,
  FreightSummaryResponse,
  normalizePageResponse,
  SpringPageResponse,
} from '../models/freight.model';

export interface FreightUserLocation {
  latitude: number;
  longitude: number;
}

@Injectable({ providedIn: 'root' })
export class FreightService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/freights`;

  listPublished(page = 0, size = 10, location?: FreightUserLocation): Observable<PageResponse<FreightSummaryResponse>> {
    let params = new HttpParams().set('page', page).set('size', size);

    if (location) {
      params = params
        .set('userLatitude', location.latitude)
        .set('userLongitude', location.longitude);
    }

    return this.http.get<SpringPageResponse<FreightSummaryResponse>>(this.base, { params, withCredentials: true })
      .pipe(map(normalizePageResponse));
  }

  listAll(page = 0, size = 10): Observable<PageResponse<FreightSummaryResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<SpringPageResponse<FreightSummaryResponse>>(`${this.base}/all`, { params, withCredentials: true })
      .pipe(map(normalizePageResponse));
  }

  listMine(page = 0, size = 10, location?: FreightUserLocation): Observable<PageResponse<FreightSummaryResponse>> {
    const params = this.buildPageParams(page, size, location);
    return this.http.get<SpringPageResponse<FreightSummaryResponse>>(`${this.base}/mine`, { params, withCredentials: true })
      .pipe(map(normalizePageResponse));
  }

  listAssigned(page = 0, size = 10, location?: FreightUserLocation): Observable<PageResponse<FreightSummaryResponse>> {
    const params = this.buildPageParams(page, size, location);
    return this.http.get<SpringPageResponse<FreightSummaryResponse>>(`${this.base}/assigned`, { params, withCredentials: true })
      .pipe(map(normalizePageResponse));
  }

  private buildPageParams(page: number, size: number, location?: FreightUserLocation): HttpParams {
    let params = new HttpParams().set('page', page).set('size', size);
    if (location) {
      params = params
        .set('userLatitude', location.latitude)
        .set('userLongitude', location.longitude);
    }
    return params;
  }

  getById(id: string): Observable<FreightResponse> {
    return this.http.get<FreightResponse>(`${this.base}/${id}`, { withCredentials: true });
  }

  create(req: FreightRequest): Observable<FreightResponse> {
    return this.http.post<FreightResponse>(this.base, req, { withCredentials: true });
  }

  update(id: string, req: FreightRequest): Observable<FreightResponse> {
    return this.http.put<FreightResponse>(`${this.base}/${id}`, req, { withCredentials: true });
  }

  publish(id: string): Observable<FreightResponse> {
    return this.http.patch<FreightResponse>(`${this.base}/${id}/publish`, {}, { withCredentials: true });
  }

  cancel(id: string): Observable<FreightResponse> {
    return this.http.patch<FreightResponse>(`${this.base}/${id}/cancel`, {}, { withCredentials: true });
  }

  updateStatus(id: string, status: FreightStatus, driverCpf?: string): Observable<FreightResponse> {
    return this.http.patch<FreightResponse>(
      `${this.base}/${id}/status`,
      driverCpf ? { status, driverCpf } : { status },
      { withCredentials: true },
    );
  }
}

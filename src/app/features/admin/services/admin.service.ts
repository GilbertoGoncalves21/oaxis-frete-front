import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CarrierResponse, CarrierStatus, CarrierUpdateRequest } from '../models/carrier-admin.model';
import { DriverResponse, DriverStatus, DriverUpdateRequest } from '../models/driver-admin.model';
import { normalizePageResponse, PageResponse, SpringPageResponse } from '../../freights/models/freight.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // ─── Carriers ─────────────────────────────────
  listCarriers(page = 0, size = 20): Observable<PageResponse<CarrierResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<SpringPageResponse<CarrierResponse>>(`${this.base}/api/admin/carriers`, { params, withCredentials: true })
      .pipe(map(normalizePageResponse));
  }

  updateCarrierStatus(id: string, status: CarrierStatus): Observable<CarrierResponse> {
    return this.http.patch<CarrierResponse>(`${this.base}/api/admin/carriers/${id}/status`, { status }, { withCredentials: true });
  }

  updateCarrier(id: string, req: CarrierUpdateRequest): Observable<CarrierResponse> {
    return this.http.put<CarrierResponse>(`${this.base}/api/admin/carriers/${id}`, req, { withCredentials: true });
  }

  // ─── Drivers ──────────────────────────────────
  listDrivers(page = 0, size = 20): Observable<PageResponse<DriverResponse>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<SpringPageResponse<DriverResponse>>(`${this.base}/api/admin/drivers`, { params, withCredentials: true })
      .pipe(map(normalizePageResponse));
  }

  approveDriver(id: string): Observable<DriverResponse> {
    return this.http.patch<DriverResponse>(`${this.base}/api/admin/drivers/${id}/approve`, {}, { withCredentials: true });
  }

  rejectDriver(id: string): Observable<DriverResponse> {
    return this.http.patch<DriverResponse>(`${this.base}/api/admin/drivers/${id}/reject`, {}, { withCredentials: true });
  }

  updateDriverStatus(id: string, status: DriverStatus): Observable<DriverResponse> {
    return this.http.patch<DriverResponse>(`${this.base}/api/admin/drivers/${id}/status`, { status }, { withCredentials: true });
  }
}

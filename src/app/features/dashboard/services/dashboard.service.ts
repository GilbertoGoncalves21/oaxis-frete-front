import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AdminDashboardResponse,
  CarrierDashboardResponse,
  DriverDashboardResponse,
} from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/dashboard`;

  getCarrierDashboard(): Observable<CarrierDashboardResponse> {
    return this.http.get<CarrierDashboardResponse>(`${this.base}/carrier`, { withCredentials: true });
  }

  getDriverDashboard(): Observable<DriverDashboardResponse> {
    return this.http.get<DriverDashboardResponse>(`${this.base}/driver`, { withCredentials: true });
  }

  getAdminDashboard(): Observable<AdminDashboardResponse> {
    return this.http.get<AdminDashboardResponse>(`${this.base}/admin`, { withCredentials: true });
  }
}

import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface CarrierProfileResponse {
    id: string;
    cnpj: string;
    legalName: string;
    tradeName: string;
    email: string;
    whatsapp: string;
    planName?: string;
    isAdmin: boolean;
    createdAt: string;
}

export interface CarrierProfileUpdateRequest {
    legalName: string;
    tradeName?: string;
    email: string;
    whatsapp?: string;
}

export interface DriverProfileResponse {
    id: string;
    cpf: string;
    fullName: string;
    email: string;
    whatsapp: string;
    status: string;
    createdAt: string;
}

export interface DriverProfileUpdateRequest {
    fullName: string;
    email: string;
    whatsapp?: string;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
    private readonly http = inject(HttpClient);
    private readonly base = environment.apiUrl;

    getCarrierProfile(): Observable<CarrierProfileResponse> {
        return this.http.get<CarrierProfileResponse>(`${this.base}/api/carriers/me`, {
            withCredentials: true,
        });
    }

    updateCarrierProfile(req: CarrierProfileUpdateRequest): Observable<CarrierProfileResponse> {
        return this.http.put<CarrierProfileResponse>(`${this.base}/api/carriers/me`, req, {
            withCredentials: true,
        });
    }

    getDriverProfile(): Observable<DriverProfileResponse> {
        return this.http.get<DriverProfileResponse>(`${this.base}/api/drivers/me`, {
            withCredentials: true,
        });
    }

    updateDriverProfile(req: DriverProfileUpdateRequest): Observable<DriverProfileResponse> {
        return this.http.put<DriverProfileResponse>(`${this.base}/api/drivers/me`, req, {
            withCredentials: true,
        });
    }
}

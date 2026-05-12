import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CarrierRegisterRequest,
  CarrierRegisterResponse,
  ChangePasswordRequest,
  CompanyLoginRequest,
  DriverLoginRequest,
  DriverRegisterRequest,
  DriverRegisterResponse,
  ForgotPasswordRequest,
  LoginResponse,
  ResetPasswordRequest,
  UserSession,
  ValidateRecoveryCodeRequest,
  VerifyEmailRequest,
} from './models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl + '/v1/auth';
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _currentUser = signal<UserSession | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  checkSession(): Observable<void> {
    return this.http
      .get<LoginResponse>(`${this.apiUrl}/me`, { withCredentials: true })
      .pipe(
        tap(res => this._currentUser.set(res.user)),
        map(() => undefined as void),
        catchError(() => of(undefined as void))
      );
  }

  loginCompany(request: CompanyLoginRequest): Observable<void> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login/company`, request, { withCredentials: true })
      .pipe(
        tap(res => this._currentUser.set(res.user)),
        map(() => undefined as void)
      );
  }

  loginDriver(request: DriverLoginRequest): Observable<void> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login/driver`, request, { withCredentials: true })
      .pipe(
        tap(res => this._currentUser.set(res.user)),
        map(() => undefined as void)
      );
  }

  registerCarrier(request: CarrierRegisterRequest): Observable<CarrierRegisterResponse> {
    return this.http.post<CarrierRegisterResponse>(`${this.apiUrl}/register/company`, request);
  }

  registerDriver(request: DriverRegisterRequest): Observable<DriverRegisterResponse> {
    return this.http.post<DriverRegisterResponse>(`${this.apiUrl}/register/driver`, request);
  }

  verifyEmail(request: VerifyEmailRequest): Observable<void> {
    return this.http
      .post(`${this.apiUrl}/verify-email`, request)
      .pipe(map(() => undefined as void));
  }

  forgotPassword(request: ForgotPasswordRequest): Observable<void> {
    return this.http
      .post(`${this.apiUrl}/forgot-password`, request)
      .pipe(map(() => undefined as void));
  }

  validateRecoveryCode(request: ValidateRecoveryCodeRequest): Observable<void> {
    return this.http
      .post(`${this.apiUrl}/validate-recovery-code`, request)
      .pipe(map(() => undefined as void));
  }

  resetPassword(request: ResetPasswordRequest): Observable<void> {
    return this.http
      .post(`${this.apiUrl}/reset-password`, request)
      .pipe(map(() => undefined as void));
  }

  changePassword(request: ChangePasswordRequest, accountType: 'carrier' | 'driver'): Observable<void> {
    const base = environment.apiUrl + '/api';
    const url = accountType === 'carrier' ? `${base}/carriers/me/password` : `${base}/drivers/me/password`;
    return this.http
      .patch(url, request, { withCredentials: true })
      .pipe(map(() => undefined as void));
  }

  logout(): void {
    this._currentUser.set(null);
    this.http
      .post(`${this.apiUrl}/logout`, {}, { withCredentials: true })
      .subscribe({ error: () => {} });
    this.router.navigate(['/login']);
  }
}

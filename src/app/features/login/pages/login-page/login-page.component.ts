import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';
import { AuthService } from '../../../../core/auth/auth.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';

type BackendErrorBody = Record<string, unknown>;
type LoginProfile = 'CARRIER' | 'DRIVER';

@Component({
    selector: 'app-login-page',
    imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        NgxMaskDirective,
        RouterLink,
    ],
    templateUrl: './login-page.component.html',
    styleUrl: './login-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPageComponent {
    private readonly authService = inject(AuthService);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly router = inject(Router);
    private readonly fb = inject(FormBuilder);

    private readonly _loading = signal(false);
    private readonly _profile = signal<LoginProfile | null>(null);

    readonly showPassword = signal(false);
    readonly showDriverPassword = signal(false);

    get loading(): boolean {
        return this._loading();
    }

    get profile(): LoginProfile | null {
        return this._profile();
    }

    get isCarrierSelected(): boolean {
        return this._profile() === 'CARRIER';
    }

    get isDriverSelected(): boolean {
        return this._profile() === 'DRIVER';
    }

    get registerRoute(): string {
        return this._profile() === 'DRIVER'
            ? '/login/cadastro/motorista'
            : '/login/cadastro/transportadora';
    }

    get profileTitle(): string {
        if (this._profile() === 'CARRIER') return 'Acesse como Transportadora';
        if (this._profile() === 'DRIVER') return 'Acesse como Motorista';
        return 'Acesse sua conta';
    }

    readonly companyForm = this.fb.nonNullable.group({
        email: [EMPTY, [Validators.required, Validators.email]],
        password: [EMPTY, [Validators.required, Validators.minLength(4)]],
    });

    readonly driverForm = this.fb.nonNullable.group({
        cpf: [EMPTY, [Validators.required, Validators.minLength(11)]],
        password: [EMPTY, [Validators.required, Validators.minLength(4)]],
    });

    selectProfile(profile: LoginProfile): void {
        this._profile.set(profile);
        this._loading.set(false);
        this.cdr.markForCheck();
    }

    backToSelection(): void {
        this._profile.set(null);
        this._loading.set(false);
        this.companyForm.reset();
        this.driverForm.reset();
        this.showPassword.set(false);
        this.showDriverPassword.set(false);
        this.cdr.markForCheck();
    }

    togglePassword(): void {
        this.showPassword.update((v) => !v);
        this.cdr.markForCheck();
    }

    toggleDriverPassword(): void {
        this.showDriverPassword.update((v) => !v);
        this.cdr.markForCheck();
    }

    loginCompany(): void {
        if (this.companyForm.invalid) {
            this.companyForm.markAllAsTouched();
            this.cdr.markForCheck();
            return;
        }
        this._loading.set(true);
        this.cdr.markForCheck();
        SwalUtils.showLoading(true);
        this.authService.loginCompany(this.companyForm.getRawValue()).subscribe({
            next: () => {
                SwalUtils.showLoading(false);
                this.cdr.markForCheck();
                this.router.navigate(['/home']);
            },
            error: (err: HttpErrorResponse) => {
                SwalUtils.showErrorMessage(this.getErrorMessage(err));
                this._loading.set(false);
                this.cdr.markForCheck();
            },
        });
    }

    loginDriver(): void {
        if (this.driverForm.invalid) {
            this.driverForm.markAllAsTouched();
            this.cdr.markForCheck();
            return;
        }
        this._loading.set(true);
        this.cdr.markForCheck();
        SwalUtils.showLoading(true);
        this.authService.loginDriver(this.driverForm.getRawValue()).subscribe({
            next: () => {
                SwalUtils.showLoading(false);
                this.cdr.markForCheck();
                this.router.navigate(['/home']);
            },
            error: (err: HttpErrorResponse) => {
                SwalUtils.showErrorMessage(this.getErrorMessage(err));
                this._loading.set(false);
                this.cdr.markForCheck();
            },
        });
    }

    private getErrorMessage(err: HttpErrorResponse): string {
        if (err.status === 0) return 'Sem conexão com o servidor.';

        const backendMessage = this.getBackendMessage(err);
        if (backendMessage) return backendMessage;

        if (err.status === 401) return 'Credenciais inválidas. Verifique os dados e tente novamente.';
        if (err.status === 403) return 'Seu acesso ainda não está liberado. Verifique a situação do cadastro.';
        if (err.status === 400) return 'Confira os dados informados e tente novamente.';

        return 'Erro inesperado. Tente novamente.';
    }

    private getBackendMessage(err: HttpErrorResponse): string | null {
        const error = err.error;

        if (typeof error === 'string') {
            return this.normalizeBackendMessage(error);
        }

        if (!error || typeof error !== 'object') return null;

        const body = error as BackendErrorBody;
        const validationMessages = this.extractValidationMessages(body['errors']);
        if (validationMessages.length) return validationMessages.join('\n');

        return this.firstValidMessage(body['message'], body['detail']);
    }

    private firstValidMessage(...values: unknown[]): string | null {
        for (const value of values) {
            if (typeof value !== 'string') continue;

            const message = this.normalizeBackendMessage(value);
            if (message) return message;
        }

        return null;
    }

    private extractValidationMessages(errors: unknown): string[] {
        if (!Array.isArray(errors)) return [];

        return errors
            .map((item) => {
                if (typeof item === 'string') return this.normalizeBackendMessage(item);
                if (!item || typeof item !== 'object') return null;

                const errorItem = item as BackendErrorBody;
                return this.firstValidMessage(errorItem['message'], errorItem['defaultMessage']);
            })
            .filter((message): message is string => !!message);
    }

    private normalizeBackendMessage(message: string): string | null {
        const normalized = message.trim();
        if (!normalized || this.isGenericBackendMessage(normalized)) return null;
        return normalized;
    }

    private isGenericBackendMessage(message: string): boolean {
        return ['unauthorized', 'forbidden', 'bad request', 'internal server error'].includes(
            message.toLowerCase(),
        );
    }
}

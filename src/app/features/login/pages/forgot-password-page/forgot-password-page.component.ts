import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../../core/auth/auth.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';

@Component({
    selector: 'app-forgot-password-page',
    imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        RouterLink,
    ],
    templateUrl: './forgot-password-page.component.html',
    styleUrl: './forgot-password-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordPageComponent {
    private readonly authService = inject(AuthService);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly router = inject(Router);
    private readonly fb = inject(FormBuilder);

    readonly loading = signal(false);

    readonly form = this.fb.nonNullable.group({
        email: [EMPTY, [Validators.required, Validators.email]],
        document: [EMPTY, [Validators.required]],
    });

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            this.cdr.markForCheck();
            return;
        }
        this.loading.set(true);
        this.cdr.markForCheck();
        SwalUtils.showLoading(true);
        const value = this.form.getRawValue();
        this.authService.forgotPassword(value).subscribe({
            next: () => {
                SwalUtils.showSuccessMessage(
                    'Se o cadastro existir, um código foi enviado ao seu e-mail.',
                );
                sessionStorage.setItem('oaxis.pwd-recovery-email', value.email);
                this.cdr.markForCheck();
                this.router.navigate(['/login/redefinir-senha']);
            },
            error: (err: HttpErrorResponse) => {
                SwalUtils.showErrorMessage(this.getError(err));
                this.loading.set(false);
                this.cdr.markForCheck();
            },
        });
    }

    private getError(err: HttpErrorResponse): string {
        if (err.status === 0) return 'Sem conexão com o servidor.';
        return (err.error?.message as string) ?? 'Erro inesperado. Tente novamente.';
    }
}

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

@Component({
  selector: 'app-register-driver-page',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    NgxMaskDirective,
    RouterLink,
  ],
  templateUrl: './register-driver-page.component.html',
  styleUrl: './register-driver-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterDriverPageComponent {
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    cpf: [EMPTY, [Validators.required, Validators.minLength(11)]],
    fullName: [EMPTY, [Validators.required]],
    email: [EMPTY, [Validators.required, Validators.email]],
    whatsapp: [EMPTY],
    password: [EMPTY, [Validators.required, Validators.minLength(6)]],
    confirmPassword: [EMPTY, [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
    const value = this.form.getRawValue();
    if (value.password !== value.confirmPassword) {
      SwalUtils.showErrorMessage('As senhas não conferem.');
      this.cdr.markForCheck();
      return;
    }
    this.loading.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);
    this.authService.registerDriver(value).subscribe({
      next: (response) => {
        SwalUtils.showSuccessMessage(
          'Cadastro realizado! Verifique seu e-mail para ativar a conta.',
        );
        this.cdr.markForCheck();
        this.router.navigate(['/login/verificar-email'], {
          queryParams: { entityId: response.id },
        });
      },
      error: (err: HttpErrorResponse) => {
        SwalUtils.showErrorMessage(this.getError(err));
        this.loading.set(false);
        this.cdr.markForCheck();
      },
    });
  }

  private getError(err: HttpErrorResponse): string {
    if (err.status === 409) return (err.error?.message as string) ?? 'CPF ou e-mail já cadastrado.';
    if (err.status === 0) return 'Sem conexão com o servidor.';
    return (err.error?.message as string) ?? 'Erro inesperado. Tente novamente.';
  }
}

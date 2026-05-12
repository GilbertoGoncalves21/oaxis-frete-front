import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../../core/auth/auth.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';

type Step = 'code' | 'password';

const RECOVERY_EMAIL_KEY = 'oaxis.pwd-recovery-email';

@Component({
  selector: 'app-reset-password-page',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    RouterLink,
  ],
  templateUrl: './reset-password-page.component.html',
  styleUrl: './reset-password-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordPageComponent {
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(false);
  readonly showNew = signal(false);
  readonly showConfirm = signal(false);
  readonly step = signal<Step>('code');

  readonly email: string;

  readonly codeForm = this.fb.nonNullable.group({
    code: [EMPTY, [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
  });

  readonly passwordForm = this.fb.nonNullable.group({
    newPassword: [EMPTY, [Validators.required, Validators.minLength(6)]],
    confirmPassword: [EMPTY, [Validators.required]],
  });

  constructor() {
    this.email = sessionStorage.getItem(RECOVERY_EMAIL_KEY) ?? EMPTY;
  }

  submitCode(): void {
    if (this.codeForm.invalid) {
      this.codeForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
    if (!this.email) {
      SwalUtils.showErrorMessage('Solicite o código pela tela "Esqueci minha senha".');
      this.cdr.markForCheck();
      return;
    }
    this.loading.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);
    this.authService
      .validateRecoveryCode({ email: this.email, code: this.codeForm.controls.code.value })
      .subscribe({
        next: () => {
          SwalUtils.showLoading(false);
          this.step.set('password');
          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: (err: HttpErrorResponse) => {
          SwalUtils.showErrorMessage(this.getError(err));
          this.loading.set(false);
          this.cdr.markForCheck();
        },
      });
  }

  submitPassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
    const value = this.passwordForm.getRawValue();
    if (value.newPassword !== value.confirmPassword) {
      SwalUtils.showErrorMessage('As senhas não conferem.');
      this.cdr.markForCheck();
      return;
    }
    this.loading.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);
    this.authService
      .resetPassword({
        email: this.email,
        code: this.codeForm.controls.code.value,
        newPassword: value.newPassword,
        confirmPassword: value.confirmPassword,
      })
      .subscribe({
        next: () => {
          sessionStorage.removeItem(RECOVERY_EMAIL_KEY);
          SwalUtils.showSuccessMessage('Senha redefinida com sucesso! Faça login com a nova senha.');
          this.cdr.markForCheck();
          this.router.navigate(['/login']);
        },
        error: (err: HttpErrorResponse) => {
          SwalUtils.showErrorMessage(this.getError(err));
          this.loading.set(false);
          this.cdr.markForCheck();
        },
      });
  }

  backToCode(): void {
    this.step.set('code');
    this.passwordForm.reset();
    this.showNew.set(false);
    this.showConfirm.set(false);
    this.cdr.markForCheck();
  }

  private getError(err: HttpErrorResponse): string {
    if (err.status === 400) return (err.error?.message as string) ?? 'Código inválido ou expirado.';
    if (err.status === 0) return 'Sem conexão com o servidor.';
    return (err.error?.message as string) ?? 'Erro inesperado. Tente novamente.';
  }
}

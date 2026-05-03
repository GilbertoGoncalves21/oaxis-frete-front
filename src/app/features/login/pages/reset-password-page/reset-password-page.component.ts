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

  readonly form = this.fb.nonNullable.group({
    entityId: [EMPTY, [Validators.required]],
    code: [EMPTY, [Validators.required]],
    newPassword: [EMPTY, [Validators.required, Validators.minLength(6)]],
    confirmPassword: [EMPTY, [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
    const value = this.form.getRawValue();
    if (value.newPassword !== value.confirmPassword) {
      SwalUtils.showErrorMessage('As senhas não conferem.');
      this.cdr.markForCheck();
      return;
    }
    this.loading.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);
    this.authService.resetPassword(value).subscribe({
      next: () => {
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

  private getError(err: HttpErrorResponse): string {
    if (err.status === 400) return (err.error?.message as string) ?? 'Código inválido, expirado ou senhas não conferem.';
    if (err.status === 0) return 'Sem conexão com o servidor.';
    return (err.error?.message as string) ?? 'Erro inesperado. Tente novamente.';
  }
}

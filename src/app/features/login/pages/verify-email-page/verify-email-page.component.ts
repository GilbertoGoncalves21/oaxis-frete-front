import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../../core/auth/auth.service';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';

@Component({
  selector: 'app-verify-email-page',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    RouterLink,
  ],
  templateUrl: './verify-email-page.component.html',
  styleUrl: './verify-email-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyEmailPageComponent {
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(false);
  readonly hasEntityId = signal(false);

  readonly form = this.fb.nonNullable.group({
    entityId: [EMPTY, [Validators.required]],
    code: [EMPTY, [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
  });

  constructor() {
    const entityId = this.route.snapshot.queryParamMap.get('entityId');
    if (entityId) {
      this.form.patchValue({ entityId });
      this.hasEntityId.set(true);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
    this.loading.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);
    this.authService.verifyEmail(this.form.getRawValue()).subscribe({
      next: () => {
        SwalUtils.showSuccessMessage('E-mail verificado com sucesso! Faça login para continuar.');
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
    if (err.status === 400) return 'Código inválido ou expirado.';
    if (err.status === 0) return 'Sem conexão com o servidor.';
    return (err.error?.message as string) ?? 'Erro inesperado. Tente novamente.';
  }
}

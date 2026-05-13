import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UpperCasePipe } from '@angular/common';
import { NgxMaskDirective } from 'ngx-mask';
import { AuthService } from '../../../../core/auth/auth.service';
import { ProfileService, CarrierProfileResponse } from '../../services/profile.service';
import { SwalUtils, PhoneUtils } from 'src/app/shared/utils';
import { EMPTY } from 'src/app/shared/utils';
import { LoadingSkeletonComponent, SegmentedControlComponent, SegmentOption } from 'src/app/shared/components';

type ProfileTab = 'data' | 'password';

@Component({
    selector: 'app-carrier-profile-page',
    imports: [
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        NgxMaskDirective,
        UpperCasePipe,
        SegmentedControlComponent,
        LoadingSkeletonComponent,
    ],
    templateUrl: './carrier-profile-page.component.html',
    styleUrl: './carrier-profile-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarrierProfilePageComponent implements OnInit {
    private readonly profileService = inject(ProfileService);
    private readonly authService = inject(AuthService);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly fb = inject(FormBuilder);

    readonly profile = signal<CarrierProfileResponse | null>(null);
    readonly loading = signal(true);
    readonly saving = signal(false);
    readonly savingPassword = signal(false);
    readonly showCurrentPwd = signal(false);
    readonly showNewPwd = signal(false);
    readonly showConfirmPwd = signal(false);
    readonly activeTab = signal<ProfileTab>('data');

    readonly tabOptions: SegmentOption<ProfileTab>[] = [
        { value: 'data', label: 'Dados' },
        { value: 'password', label: 'Senha' },
    ];

    readonly profileForm = this.fb.nonNullable.group({
        tradeName: [EMPTY, Validators.required],
        whatsapp: [EMPTY, Validators.required],
    });

    readonly passwordForm = this.fb.nonNullable.group(
        {
            currentPassword: [EMPTY, [Validators.required, Validators.minLength(6)]],
            newPassword: [EMPTY, [Validators.required, Validators.minLength(6)]],
            confirmPassword: [EMPTY, Validators.required],
        },
        { validators: confirmPasswordValidator },
    );

    ngOnInit(): void {
        this.profileService.getCarrierProfile().subscribe({
            next: (p) => {
                this.profile.set(p);
                this.profileForm.patchValue({
                    tradeName: p.tradeName,
                    whatsapp: PhoneUtils.toNationalDigits(p.whatsapp),
                });
                this.loading.set(false);
                this.cdr.markForCheck();
            },
            error: () => { this.loading.set(false); this.cdr.markForCheck(); },
        });
    }

    saveProfile(): void {
        if (this.profileForm.invalid) {
            this.profileForm.markAllAsTouched();
            this.cdr.markForCheck();
            return;
        }
        const profile = this.profile();
        if (!profile) return;
        const v = this.profileForm.getRawValue();
        this.saving.set(true);
        this.cdr.markForCheck();
        SwalUtils.showLoading(true);
        this.profileService
            .updateCarrierProfile({
                legalName: profile.legalName,
                tradeName: v.tradeName,
                email: profile.email,
                whatsapp: v.whatsapp.replace(/\D/g, ''),
            })
            .subscribe({
                next: (p) => {
                    SwalUtils.showSuccessMessage('Perfil atualizado!');
                    this.profile.set(p);
                    this.saving.set(false);
                    this.cdr.markForCheck();
                },
                error: (err) => {
                    SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao salvar.');
                    this.saving.set(false);
                    this.cdr.markForCheck();
                },
            });
    }

    changePassword(): void {
        if (this.passwordForm.invalid) {
            this.passwordForm.markAllAsTouched();
            this.cdr.markForCheck();
            return;
        }
        const v = this.passwordForm.getRawValue();
        this.savingPassword.set(true);
        this.cdr.markForCheck();
        SwalUtils.showLoading(true);
        this.authService
            .changePassword(
                {
                    currentPassword: v.currentPassword,
                    newPassword: v.newPassword,
                    confirmPassword: v.confirmPassword,
                },
                'carrier',
            )
            .subscribe({
                next: () => {
                    SwalUtils.showSuccessMessage('Senha alterada com sucesso!');
                    this.passwordForm.reset();
                    this.savingPassword.set(false);
                    this.cdr.markForCheck();
                },
                error: (err) => {
                    SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao alterar senha.');
                    this.savingPassword.set(false);
                    this.cdr.markForCheck();
                },
            });
    }
}

function confirmPasswordValidator(group: import('@angular/forms').AbstractControl) {
    const p = group.get('newPassword')?.value;
    const c = group.get('confirmPassword')?.value;
    return p && c && p !== c ? { passwordMismatch: true } : null;
}

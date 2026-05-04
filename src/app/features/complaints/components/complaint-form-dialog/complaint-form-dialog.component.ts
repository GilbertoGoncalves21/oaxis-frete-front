import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ComplaintService } from '../../services/complaint.service';
import {
    COMPLAINT_CATEGORY_ICONS,
    COMPLAINT_CATEGORY_LABELS,
    COMPLAINT_CATEGORY_OPTIONS,
    ComplaintCategory,
    ComplaintCreateRequest,
    ComplaintResponse,
} from '../../models/complaint.model';
import { EMPTY, SwalUtils } from '../../../../shared/utils';

@Component({
    selector: 'app-complaint-form-dialog',
    imports: [
        ReactiveFormsModule,
        MatButtonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatSelectModule,
    ],
    templateUrl: './complaint-form-dialog.component.html',
    styleUrl: './complaint-form-dialog.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplaintFormDialogComponent {
    private readonly complaintService = inject(ComplaintService);
    private readonly dialogRef = inject(MatDialogRef<ComplaintFormDialogComponent, ComplaintResponse>);
    private readonly formBuilder = inject(FormBuilder);

    private _saving = signal(false);

    readonly categoryLabels = COMPLAINT_CATEGORY_LABELS;
    readonly categoryIcons = COMPLAINT_CATEGORY_ICONS;
    readonly categoryOptions = COMPLAINT_CATEGORY_OPTIONS;

    readonly form = this.formBuilder.nonNullable.group({
        category: ['COMPLAINT' as ComplaintCategory, Validators.required],
        subject: [EMPTY, [Validators.required, Validators.maxLength(140)]],
        message: [EMPTY, [Validators.required, Validators.maxLength(5000)]],
    });

    get saving(): boolean {
        return this._saving();
    }

    cancel(): void {
        this.dialogRef.close();
    }

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const request: ComplaintCreateRequest = this.form.getRawValue();

        this._saving.set(true);
        SwalUtils.showLoading(true);

        this.complaintService.create(request).subscribe({
            next: (created: ComplaintResponse) => {
                SwalUtils.showSuccessMessage('Solicitação enviada!');
                this._saving.set(false);
                this.dialogRef.close(created);
            },
            error: (error) => {
                SwalUtils.showErrorMessage(
                    error.error?.message ?? 'Erro ao enviar solicitação.',
                );
                this._saving.set(false);
            },
        });
    }
}

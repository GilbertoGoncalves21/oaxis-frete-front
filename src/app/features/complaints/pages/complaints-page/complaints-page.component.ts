import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { AuthService } from '../../../../core/auth/auth.service';
import { EMPTY, SwalUtils } from '../../../../shared/utils';
import {
  COMPLAINT_REQUESTER_TYPE_LABELS,
  COMPLAINT_STATUS_LABELS,
  ComplaintResponse,
  ComplaintStatus,
} from '../../models/complaint.model';
import { ComplaintService } from '../../services/complaint.service';

@Component({
  selector: 'app-complaints-page',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
  ],
  templateUrl: './complaints-page.component.html',
  styleUrl: './complaints-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplaintsPageComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly complaintService = inject(ComplaintService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);

  readonly complaints = signal<ComplaintResponse[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly showForm = signal(false);
  readonly replyingId = signal<string | null>(null);
  readonly replyDrafts = signal<Record<string, string>>({});
  readonly totalElements = signal(0);
  readonly pageSize = signal(20);
  readonly pageIndex = signal(0);

  readonly isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');
  readonly statusLabels = COMPLAINT_STATUS_LABELS;
  readonly requesterTypeLabels = COMPLAINT_REQUESTER_TYPE_LABELS;

  readonly form = this.fb.nonNullable.group({
    subject: [EMPTY, [Validators.required, Validators.maxLength(140)]],
    message: [EMPTY, [Validators.required, Validators.maxLength(5000)]],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.cdr.markForCheck();

    const request = this.isAdmin()
      ? this.complaintService.listAdmin(this.pageIndex(), this.pageSize())
      : this.complaintService.listMine(this.pageIndex(), this.pageSize());

    request.subscribe({
      next: (res) => {
        this.complaints.set(res.content);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        this.cdr.markForCheck();
      },
    });
  }

  openCreate(): void {
    this.form.reset({ subject: EMPTY, message: EMPTY });
    this.showForm.set(true);
    this.cdr.markForCheck();
  }

  closeForm(): void {
    this.showForm.set(false);
    this.cdr.markForCheck();
  }

  create(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.saving.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);

    this.complaintService.create(this.form.getRawValue()).subscribe({
      next: () => {
        SwalUtils.showSuccessMessage('Reclamação enviada!');
        this.saving.set(false);
        this.showForm.set(false);
        this.pageIndex.set(0);
        this.cdr.markForCheck();
        this.load();
      },
      error: (err) => {
        SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao enviar reclamação.');
        this.saving.set(false);
        this.cdr.markForCheck();
      },
    });
  }

  onPage(e: PageEvent): void {
    this.pageIndex.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
    this.cdr.markForCheck();
    this.load();
  }

  replyDraft(id: string): string {
    return this.replyDrafts()[id] ?? EMPTY;
  }

  setReply(id: string, event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.replyDrafts.update((drafts) => ({ ...drafts, [id]: value }));
  }

  reply(complaint: ComplaintResponse): void {
    const response = this.replyDraft(complaint.id).trim();
    if (!response) {
      SwalUtils.showWarningMessage('Informe a resposta antes de enviar.');
      return;
    }

    this.replyingId.set(complaint.id);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);

    this.complaintService.reply(complaint.id, { response }).subscribe({
      next: () => {
        SwalUtils.showSuccessMessage('Resposta enviada!');
        this.replyDrafts.update((drafts) => {
          const next = { ...drafts };
          delete next[complaint.id];
          return next;
        });
        this.replyingId.set(null);
        this.cdr.markForCheck();
        this.load();
      },
      error: (err) => {
        SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao responder reclamação.');
        this.replyingId.set(null);
        this.cdr.markForCheck();
      },
    });
  }

  statusClass(status: ComplaintStatus): string {
    return status === 'ANSWERED' ? 'badge-answered' : 'badge-open';
  }

  trackById(_: number, complaint: ComplaintResponse): string {
    return complaint.id;
  }
}

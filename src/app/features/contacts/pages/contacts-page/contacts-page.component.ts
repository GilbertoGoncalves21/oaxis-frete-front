import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NgxMaskDirective } from 'ngx-mask';
import { ContactService } from '../../services/contact.service';
import { UpperCasePipe } from '@angular/common';
import { ContactRequest, ContactResponse } from '../../models/contact.model';
import { PhoneUtils, SwalUtils } from 'src/app/shared/utils';
import { EMPTY } from 'src/app/shared/utils';
import {
    EmptyStateComponent,
    LoadingSkeletonComponent,
    PageHeaderComponent,
    StatusBadgeComponent,
} from 'src/app/shared/components';

@Component({
  selector: 'app-contacts-page',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    NgxMaskDirective,
    UpperCasePipe,
    PageHeaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    LoadingSkeletonComponent,
  ],
  templateUrl: './contacts-page.component.html',
  styleUrl: './contacts-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactsPageComponent implements OnInit {
  private readonly contactService = inject(ContactService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);

  readonly contacts = signal<ContactResponse[]>([]);
  readonly loading = signal(true);
  readonly showForm = signal(false);
  readonly editContact = signal<ContactResponse | null>(null);
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    name:     [EMPTY, Validators.required],
    jobTitle: [EMPTY],
    whatsapp: [EMPTY, Validators.required],
    email:    [EMPTY, [Validators.email]],
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.contactService.list().subscribe({
      next: list => { this.contacts.set(list); this.loading.set(false); this.cdr.markForCheck(); },
      error: () => { this.loading.set(false); this.cdr.markForCheck(); },
    });
  }

  openCreate(): void {
    this.editContact.set(null);
    this.form.reset({ name: EMPTY, jobTitle: EMPTY, whatsapp: EMPTY, email: EMPTY });
    this.showForm.set(true);
    this.cdr.markForCheck();
  }

  openEdit(c: ContactResponse): void {
    this.editContact.set(c);
    this.form.patchValue({
      name: c.name,
      jobTitle: c.jobTitle ?? EMPTY,
      whatsapp: PhoneUtils.toNationalDigits(c.whatsapp),
      email: c.email ?? EMPTY,
    });
    this.showForm.set(true);
    this.cdr.markForCheck();
  }

  closeForm(): void { this.showForm.set(false); this.cdr.markForCheck(); }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.cdr.markForCheck(); return; }
    const v = this.form.getRawValue();
    const currentContact = this.editContact();
    const req: ContactRequest = {
      name: v.name,
      jobTitle: v.jobTitle || undefined,
      whatsapp: PhoneUtils.toNationalDigits(v.whatsapp),
      email: v.email || undefined,
      mainContact: currentContact?.mainContact ?? false,
    };
    this.saving.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);

    const op = currentContact
      ? this.contactService.update(currentContact.id, req)
      : this.contactService.create(req);

    op.subscribe({
      next: () => {
        SwalUtils.showSuccessMessage(this.editContact() ? 'Contato atualizado!' : 'Contato criado!');
        this.saving.set(false);
        this.showForm.set(false);
        this.cdr.markForCheck();
        this.load();
      },
      error: (err) => {
        SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao salvar.');
        this.saving.set(false);
        this.cdr.markForCheck();
      },
    });
  }

  delete(c: ContactResponse): void {
    SwalUtils.showConfirmationDialog('Excluir Contato', `Excluir "${c.name}"?`).then(ok => {
      if (!ok) { this.cdr.markForCheck(); return; }
      this.contactService.delete(c.id).subscribe({
        next: () => { SwalUtils.showSuccessMessage('Contato excluído.'); this.cdr.markForCheck(); this.load(); },
        error: (err) => { SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao excluir.'); this.cdr.markForCheck(); },
      });
    });
  }

  setMain(c: ContactResponse): void {
    this.contactService.setMain(c.id).subscribe({
      next: () => { SwalUtils.showSuccessMessage('Contato principal atualizado!'); this.cdr.markForCheck(); this.load(); },
      error: (err) => { SwalUtils.showErrorMessage(err.error?.message ?? 'Erro.'); this.cdr.markForCheck(); },
    });
  }

  trackById(_: number, c: ContactResponse): string { return c.id; }

  whatsappLink(value: string): string { return PhoneUtils.toWhatsappLink(value); }

  displayWhatsapp(value: string): string { return PhoneUtils.displayWhatsapp(value); }
}

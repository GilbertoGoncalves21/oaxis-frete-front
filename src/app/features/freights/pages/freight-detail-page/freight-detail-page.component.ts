import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatIconModule } from '@angular/material/icon';
import { DatePipe } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { AuthService } from '../../../../core/auth/auth.service';
import { FreightService } from '../../services/freight.service';
import {
  BODY_TYPE_LABELS,
  FREIGHT_STATUS_LABELS,
  FreightResponse,
  FreightStatus,
  VEHICLE_TYPE_LABELS,
} from '../../models/freight.model';
import { PhoneUtils, SwalUtils } from 'src/app/shared/utils';
import {
  FreightStatusOption,
  FreightStatusSheetComponent,
  FreightStatusSheetData,
} from '../../components/freight-status-sheet/freight-status-sheet.component';

interface FreightContactDialogItem {
  label: string;
  name: string;
  whatsapp?: string;
  email?: string;
  jobTitle?: string;
}

interface FreightContactsDialogData {
  contacts: FreightContactDialogItem[];
}

const FREIGHT_STATUS_OPTIONS: { label: string; value: FreightStatus }[] = [
  { label: FREIGHT_STATUS_LABELS.PUBLISHED, value: 'PUBLISHED' },
  { label: FREIGHT_STATUS_LABELS.ACCEPTED, value: 'ACCEPTED' },
  { label: FREIGHT_STATUS_LABELS.COMPLETED, value: 'COMPLETED' },
];

@Component({
  selector: 'app-freight-detail-page',
  imports: [RouterLink, MatButtonModule, MatIconModule, MatDialogModule, DatePipe],
  templateUrl: './freight-detail-page.component.html',
  styleUrl: './freight-detail-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FreightDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly freightService = inject(FreightService);
  private readonly dialog = inject(MatDialog);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly breakpoints = inject(BreakpointObserver);
  readonly authService = inject(AuthService);

  readonly isDesktop = toSignal(
    this.breakpoints.observe(['(min-width: 1024px)']).pipe(map(s => s.matches)),
    { initialValue: false }
  );
  private readonly moneyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  readonly freight = signal<FreightResponse | null>(null);
  readonly loading = signal(true);

  readonly statusLabels = FREIGHT_STATUS_LABELS;
  readonly statusOptions = FREIGHT_STATUS_OPTIONS;
  readonly vehicleLabels = VEHICLE_TYPE_LABELS;
  readonly bodyLabels = BODY_TYPE_LABELS;

  get role() { return this.authService.currentUser()?.role; }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.freightService.getById(id).subscribe({
      next: f => { this.freight.set(f); this.loading.set(false); this.cdr.markForCheck(); },
      error: () => { SwalUtils.showErrorMessage('Frete não encontrado.'); this.loading.set(false); this.cdr.markForCheck(); },
    });
  }

  publish(): void {
    const f = this.freight();
    if (!f) return;
    SwalUtils.showConfirmationDialog('Publicar Frete', 'Deseja publicar este frete agora?').then(ok => {
      if (!ok) return;
      SwalUtils.showLoading(true);
      this.freightService.publish(f.id).subscribe({
        next: updated => { SwalUtils.showSuccessMessage('Frete publicado!'); this.freight.set(updated); this.cdr.markForCheck(); },
        error: (err) => { SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao publicar.'); this.cdr.markForCheck(); },
      });
    });
  }

  cancel(): void {
    const freight = this.freight();
    if (freight) {
        SwalUtils.showConfirmationDialog('Cancelar Frete', 'Tem certeza que deseja cancelar este frete?').then(ok => {
          if (ok) {
              SwalUtils.showLoading(true);
              this.freightService.cancel(freight.id).subscribe({
                next: updated => { SwalUtils.showSuccessMessage('Frete cancelado.'); this.freight.set(updated); this.cdr.markForCheck(); },
                error: (err) => { SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao cancelar.'); this.cdr.markForCheck(); },
              });
          } else {
                SwalUtils.showInfoMessage('Ação de cancelamento foi abortada.');
                this.cdr.markForCheck();
          }
        });
    } else {
        SwalUtils.showErrorMessage('Frete não encontrado. Não é possível cancelar um frete inexistente.');
        this.cdr.markForCheck();
    }
  }

  changeFreightStatus(event: Event): void {
    const freight = this.freight();
    const status = event.target instanceof HTMLSelectElement
      ? (event.target.value as FreightStatus)
      : null;

    if (!freight || !status || status === freight.status) return;
    this.applyStatusChange(freight, status);
  }

  openStatusSheet(): void {
    const freight = this.freight();
    if (!freight) return;

    const options: FreightStatusOption[] = this.statusOptions.map(opt => ({
      value: opt.value,
      label: opt.label,
    }));

    const data: FreightStatusSheetData = {
      title: 'Alterar status',
      currentValue: this.statusSelectValue(freight.status),
      options,
    };

    this.bottomSheet
      .open(FreightStatusSheetComponent, { data })
      .afterDismissed()
      .subscribe(selected => {
        if (!selected || selected === freight.status) return;
        this.applyStatusChange(freight, selected as FreightStatus);
      });
  }

  currentStatusLabel(status: FreightStatus): string {
    const opt = this.statusOptions.find(o => o.value === status);
    return opt?.label ?? this.statusLabels[status] ?? '—';
  }

  private applyStatusChange(freight: FreightResponse, status: FreightStatus): void {
    this.confirmStatusChange(status).then(driverCpf => {
      if (driverCpf === false) {
        this.cdr.markForCheck();
        return;
      }

      SwalUtils.showLoading(true);
      this.freightService.updateStatus(
        freight.id,
        status,
        typeof driverCpf === 'string' ? driverCpf : undefined,
      ).subscribe({
        next: updated => {
          SwalUtils.showSuccessMessage('Status atualizado.');
          this.freight.set(updated);
          this.cdr.markForCheck();
        },
        error: (err) => {
          SwalUtils.showErrorMessage(this.statusErrorMessage(err, status));
          this.cdr.markForCheck();
        },
      });
    });
  }

  completeFreight(): void {
    const freight = this.freight();
    if (!freight) return;

    SwalUtils.showConfirmationDialog('Finalizar Frete', 'Deseja marcar este frete como finalizado?').then(ok => {
      if (!ok) return;
      SwalUtils.showLoading(true);
      this.freightService.updateStatus(freight.id, 'COMPLETED').subscribe({
        next: updated => {
          SwalUtils.showSuccessMessage('Frete finalizado.');
          this.freight.set(updated);
          this.cdr.markForCheck();
        },
        error: (err) => {
          SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao finalizar frete.');
          this.cdr.markForCheck();
        },
      });
    });
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      DRAFT: 'status-draft', PUBLISHED: 'status-published', ACCEPTED: 'status-accepted',
      IN_PROGRESS: 'status-progress', COMPLETED: 'status-completed', CANCELLED: 'status-cancelled',
    };
    return map[status] ?? '';
  }

  statusSelectValue(status: FreightStatus): FreightStatus | '' {
    return this.statusOptions.some(option => option.value === status) ? status : '';
  }

  canEdit(freight: FreightResponse): boolean {
    return this.isResponsibleCarrier(freight) && ['DRAFT', 'PUBLISHED'].includes(freight.status);
  }

  canManageFreightStatus(freight: FreightResponse): boolean {
    return (
      this.isResponsibleCarrier(freight) &&
      freight.status !== 'COMPLETED' &&
      freight.status !== 'CANCELLED'
    );
  }

  canCompleteFreight(freight: FreightResponse): boolean {
    return (
      this.role === 'DRIVER' &&
      freight.currentDriverAssigned &&
      freight.status !== 'COMPLETED' &&
      freight.status !== 'CANCELLED'
    );
  }

  hasNumber(value: unknown): boolean {
    return this.toNumber(value) !== null;
  }

  moneyText(value: unknown, fallback = 'A consultar'): string {
    const numberValue = this.toNumber(value);
    return numberValue === null ? fallback : this.moneyFormatter.format(numberValue);
  }

  numberText(value: unknown, unit: string): string {
    const numberValue = this.toNumber(value);
    return numberValue === null ? 'Não informado' : `${numberValue.toLocaleString('pt-BR')} ${unit}`;
  }

  whatsappLink(value: string): string {
    return PhoneUtils.toWhatsappLink(value);
  }

  displayWhatsapp(value: string): string {
    return PhoneUtils.displayWhatsapp(value);
  }

  hasFreightContacts(freight: FreightResponse): boolean {
    return this.getFreightContacts(freight).length > 0;
  }

  getFreightContacts(freight: FreightResponse): FreightContactDialogItem[] {
    const contacts: FreightContactDialogItem[] = [];

    if (freight.responsibleName || freight.responsibleWhatsapp || freight.responsibleEmail) {
      contacts.push({
        label: 'Responsável',
        name: freight.responsibleName || 'Responsável não informado',
        whatsapp: freight.responsibleWhatsapp,
        email: freight.responsibleEmail,
        jobTitle: freight.responsibleJobTitle,
      });
    }

    freight.additionalContacts.forEach(contact => {
      contacts.push({
        label: 'Contato adicional',
        name: contact.name,
        whatsapp: contact.whatsapp,
        email: contact.email,
        jobTitle: contact.jobTitle,
      });
    });

    return contacts;
  }

  contactCountText(freight: FreightResponse): string {
    const count = this.getFreightContacts(freight).length;
    return count === 1 ? '1 contato operacional' : `${count} contatos operacionais`;
  }

  openContactDialog(contact: FreightContactDialogItem): void {
    const contacts = [contact];

    if (!contacts.length) {
      return;
    }

    this.dialog.open(FreightContactsDialogComponent, {
      width: '440px',
      maxWidth: 'calc(100vw - 32px)',
      data: { contacts },
    });
    this.cdr.markForCheck();
  }

  contactInitial(name?: string): string {
    return name?.trim().charAt(0).toUpperCase() || '?';
  }

  getVehicleLabel(type: string): string { return (this.vehicleLabels as Record<string, string>)[type] ?? type; }
  getBodyLabel(type: string): string { return (this.bodyLabels as Record<string, string>)[type] ?? type; }

  private toNumber(value: unknown): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const parsedValue = typeof value === 'number'
      ? value
      : Number(String(value).replace(',', '.'));

    return Number.isFinite(parsedValue) ? parsedValue : null;
  }

  private isResponsibleCarrier(freight: FreightResponse): boolean {
    const currentUser = this.authService.currentUser();
    return currentUser?.role === 'CARRIER' && currentUser.id === freight.carrierId;
  }

  private confirmStatusChange(status: FreightStatus): Promise<boolean | string> {
    if (status === 'ACCEPTED') {
      return SwalUtils.showCpfInputDialog(
        'Atribuir Frete',
        'Informe o CPF do motorista para vincular este frete.',
      ).then(driverCpf => driverCpf ?? false);
    }

    return SwalUtils.showConfirmationDialog(
      'Alterar Status',
      `Deseja alterar o frete para ${this.statusLabels[status]}?`,
    );
  }

  private statusErrorMessage(error: unknown, status: FreightStatus): string {
    const httpError = error as { status?: number; error?: { message?: string } };
    const message = httpError.error?.message;

    if (status === 'ACCEPTED' && (httpError.status === 404 || message === 'Driver not found')) {
      return 'Motorista não encontrado.';
    }

    return message ?? 'Erro ao alterar status.';
  }
}

@Component({
  selector: 'app-freight-contacts-dialog',
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>Contatos do frete</h2>
    <mat-dialog-content class="freight-contact-dialog">
      @for (contact of data.contacts; track contact.label + contact.name + contact.whatsapp) {
        <article class="dialog-contact">
          <strong>{{ contact.name }}</strong>
          @if (contact.jobTitle) {
            <small>{{ contact.jobTitle }}</small>
          }
          @if (contact.whatsapp) {
            <a [href]="whatsappLink(contact.whatsapp)" target="_blank" rel="noopener noreferrer">
              <mat-icon aria-hidden="true">chat</mat-icon>
              {{ displayWhatsapp(contact.whatsapp) }}
            </a>
          }
          @if (contact.email) {
            <a [href]="'mailto:' + contact.email">
              <mat-icon aria-hidden="true">mail</mat-icon>
              {{ contact.email }}
            </a>
          }
        </article>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fechar</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .freight-contact-dialog{display:grid;gap:10px;padding-top:2px}
    .dialog-contact{display:grid;gap:5px;padding:12px;border:1px solid #e3eaf3;border-radius:8px;background:#fbfdff}
    strong{color:#111827;font-size:15px}
    small{color:#637187}
    a{display:inline-flex;align-items:center;gap:6px;color:#1769c2;font-weight:800;text-decoration:none;overflow-wrap:anywhere}
    a:first-of-type{color:#128c4c}
    mat-icon{font-size:17px;width:17px;height:17px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FreightContactsDialogComponent {
  readonly data = inject<FreightContactsDialogData>(MAT_DIALOG_DATA);

  whatsappLink(value: string): string {
    return PhoneUtils.toWhatsappLink(value);
  }

  displayWhatsapp(value: string): string {
    return PhoneUtils.displayWhatsapp(value);
  }
}

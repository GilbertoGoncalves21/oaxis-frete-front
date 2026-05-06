import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { map } from 'rxjs/operators';
import { AdminService } from '../../services/admin.service';
import { CarrierResponse, CARRIER_STATUS_LABELS, CarrierStatus } from '../../models/carrier-admin.model';
import { SwalUtils } from 'src/app/shared/utils';
import { MobileListCardComponent } from 'src/app/shared/components';

@Component({
  selector: 'app-admin-carriers-page',
  imports: [
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatSelectModule,
    MatFormFieldModule,
    MobileListCardComponent,
  ],
  templateUrl: './admin-carriers-page.component.html',
  styleUrl: './admin-carriers-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminCarriersPageComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly breakpoints = inject(BreakpointObserver);

  readonly carriers = signal<CarrierResponse[]>([]);
  readonly totalElements = signal(0);
  readonly loading = signal(true);
  readonly pageSize = signal(20);
  readonly pageIndex = signal(0);

  readonly statusLabels = CARRIER_STATUS_LABELS;
  readonly allStatuses = Object.keys(CARRIER_STATUS_LABELS) as CarrierStatus[];

  readonly isDesktop = toSignal(
    this.breakpoints
      .observe(['(min-width: 1024px)'])
      .pipe(map(state => state.matches)),
    { initialValue: false }
  );

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);
    this.adminService.listCarriers(this.pageIndex(), this.pageSize()).subscribe({
      next: res => {
        this.carriers.set(res.content);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
        SwalUtils.showLoading(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        SwalUtils.showLoading(false);
        this.cdr.markForCheck();
      },
    });
  }

  onPage(e: PageEvent): void { this.pageIndex.set(e.pageIndex); this.pageSize.set(e.pageSize); this.cdr.markForCheck(); this.load(); }

  changeStatus(c: CarrierResponse, status: CarrierStatus): void {
    SwalUtils.showLoading(true);
    this.adminService.updateCarrierStatus(c.id, status).subscribe({
      next: () => { SwalUtils.showSuccessMessage('Status atualizado!'); this.cdr.markForCheck(); this.load(); },
      error: (err) => { SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao atualizar.'); this.cdr.markForCheck(); },
    });
  }

  statusClass(s: CarrierStatus): string {
    const map: Record<CarrierStatus, string> = {
      ACTIVE: 'badge-active', INACTIVE: 'badge-inactive',
      AWAITING_CONFIRMATION: 'badge-pending', SUSPENDED: 'badge-suspended',
    };
    return map[s] ?? '';
  }

  trackById(_: number, c: CarrierResponse): string { return c.id; }
}

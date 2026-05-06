import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { DatePipe } from '@angular/common';
import { map } from 'rxjs/operators';
import { AdminService } from '../../services/admin.service';
import { DriverResponse, DRIVER_STATUS_LABELS, DriverStatus } from '../../models/driver-admin.model';
import { SwalUtils } from 'src/app/shared/utils';
import { MobileListCardComponent } from 'src/app/shared/components';

@Component({
  selector: 'app-admin-drivers-page',
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatPaginatorModule, DatePipe, MobileListCardComponent],
  templateUrl: './admin-drivers-page.component.html',
  styleUrl: './admin-drivers-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDriversPageComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly breakpoints = inject(BreakpointObserver);

  readonly isDesktop = toSignal(
    this.breakpoints
      .observe(['(min-width: 1024px)'])
      .pipe(map(state => state.matches)),
    { initialValue: false }
  );

  readonly drivers = signal<DriverResponse[]>([]);
  readonly totalElements = signal(0);
  readonly loading = signal(true);
  readonly pageSize = signal(20);
  readonly pageIndex = signal(0);

  readonly statusLabels = DRIVER_STATUS_LABELS;

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.cdr.markForCheck();
    SwalUtils.showLoading(true);
    this.adminService.listDrivers(this.pageIndex(), this.pageSize()).subscribe({
      next: res => {
        this.drivers.set(res.content);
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

  approve(d: DriverResponse): void {
    SwalUtils.showConfirmationDialog('Aprovar Motorista', `Aprovar ${d.fullName}?`).then(ok => {
      if (!ok) { this.cdr.markForCheck(); return; }
      SwalUtils.showLoading(true);
      this.adminService.approveDriver(d.id).subscribe({
        next: () => { SwalUtils.showSuccessMessage('Motorista aprovado!'); this.cdr.markForCheck(); this.load(); },
        error: (err) => { SwalUtils.showErrorMessage(err.error?.message ?? 'Erro.'); this.cdr.markForCheck(); },
      });
    });
  }

  reject(d: DriverResponse): void {
    SwalUtils.showConfirmationDialog('Rejeitar Motorista', `Rejeitar ${d.fullName}?`).then(ok => {
      if (!ok) { this.cdr.markForCheck(); return; }
      SwalUtils.showLoading(true);
      this.adminService.rejectDriver(d.id).subscribe({
        next: () => { SwalUtils.showSuccessMessage('Motorista rejeitado.'); this.cdr.markForCheck(); this.load(); },
        error: (err) => { SwalUtils.showErrorMessage(err.error?.message ?? 'Erro.'); this.cdr.markForCheck(); },
      });
    });
  }

  suspend(d: DriverResponse): void {
    SwalUtils.showConfirmationDialog('Suspender Motorista', `Suspender ${d.fullName}?`).then(ok => {
      if (!ok) { this.cdr.markForCheck(); return; }
      SwalUtils.showLoading(true);
      this.adminService.updateDriverStatus(d.id, 'SUSPENDED').subscribe({
        next: () => { SwalUtils.showSuccessMessage('Motorista suspenso.'); this.cdr.markForCheck(); this.load(); },
        error: (err) => { SwalUtils.showErrorMessage(err.error?.message ?? 'Erro.'); this.cdr.markForCheck(); },
      });
    });
  }

  statusClass(s: DriverStatus): string {
    const map: Record<DriverStatus, string> = {
      PENDING: 'badge-pending', APPROVED: 'badge-active', VERIFIED: 'badge-active',
      BLOCKED: 'badge-suspended', REJECTED: 'badge-rejected', SUSPENDED: 'badge-suspended',
      CANCELLED: 'badge-cancelled',
    };
    return map[s] ?? '';
  }

  trackById(_: number, d: DriverResponse): string { return d.id; }
}

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../../core/auth/auth.service';
import { UserRole } from '../../../../core/auth/models/auth.model';
import { DashboardService } from '../../services/dashboard.service';
import {
    FREIGHT_STATUS_LABELS,
    FreightSummaryResponse,
} from '../../../freights/models/freight.model';
import {
    AdminDashboardResponse,
    CarrierDashboardResponse,
    DriverDashboardResponse,
} from '../../models/dashboard.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';

const DEFAULT_ADMIN_DASHBOARD: AdminDashboardResponse = {
    totalCarriers: 0,
    totalDrivers: 0,
    totalFreights: 0,
    activeFreights: 0,
    completedFreights: 0,
    recentCarriers: [],
    recentDrivers: [],
    recentFreights: [],
};

const DEFAULT_CARRIER_DASHBOARD: CarrierDashboardResponse = {
    myFreights: 0,
    myActiveFreights: 0,
    myCompletedFreights: 0,
    totalPlatformFreights: 0,
    recentFreights: [],
};

const DEFAULT_DRIVER_DASHBOARD: DriverDashboardResponse = {
    availableFreights: 0,
    myAssignedFreights: 0,
    recentFreights: [],
};

@Component({
    selector: 'app-dashboard-page',
    imports: [MatCardModule, MatIconModule, MatButtonModule, DatePipe, RouterLink],
    templateUrl: './dashboard-page.component.html',
    styleUrl: './dashboard-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPageComponent implements OnInit {
    readonly authService = inject(AuthService);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly dashboardService = inject(DashboardService);

    readonly carrierData = signal<CarrierDashboardResponse>(DEFAULT_CARRIER_DASHBOARD);
    readonly driverData = signal<DriverDashboardResponse>(DEFAULT_DRIVER_DASHBOARD);
    readonly adminData = signal<AdminDashboardResponse>(DEFAULT_ADMIN_DASHBOARD);
    readonly loading = signal(true);

    readonly statusLabels = FREIGHT_STATUS_LABELS;

    get role(): UserRole | undefined {
        return this.authService.currentUser()?.role;
    }

    ngOnInit(): void {
        const role = this.role;
        if (role === 'CARRIER') {
            SwalUtils.showLoading(true);
            this.dashboardService.getCarrierDashboard().subscribe({
                next: (data) => {
                    this.carrierData.set(data);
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
        } else if (role === 'DRIVER') {
            SwalUtils.showLoading(true);
            this.dashboardService.getDriverDashboard().subscribe({
                next: (data) => {
                    this.driverData.set(data);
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
        } else if (role === 'ADMIN') {
            SwalUtils.showLoading(true);
            this.dashboardService.getAdminDashboard().subscribe({
                next: (data) => {
                    this.adminData.set(data);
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
        } else {
            this.loading.set(false);
            this.cdr.markForCheck();
        }
    }

    getFirstName(): string {
        const name = this.authService.currentUser()?.name ?? EMPTY;
        return name.split(' ')[0];
    }

    statusLabel(status: string): string {
        return this.statusLabels[status as keyof typeof this.statusLabels] ?? status;
    }

    statusClass(status: string): string {
        const map: Record<string, string> = {
            DRAFT: 'badge-draft',
            PUBLISHED: 'badge-published',
            ACCEPTED: 'badge-accepted',
            IN_PROGRESS: 'badge-progress',
            COMPLETED: 'badge-completed',
            CANCELLED: 'badge-cancelled',
        };
        return map[status] ?? '';
    }

    trackByFreight(_: number, freight: FreightSummaryResponse): string {
        return freight.id;
    }
}

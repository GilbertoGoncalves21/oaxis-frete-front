import { TestBed } from '@angular/core/testing';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { UserRole, UserSession } from 'src/app/core/auth/models/auth.model';
import { EMPTY } from 'src/app/shared/utils';
import {
    AdminDashboardResponse,
    CarrierDashboardResponse,
    DriverDashboardResponse,
} from '../../models/dashboard.model';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardPageComponent } from './dashboard-page.component';

describe('DashboardPageComponent', () => {
    let role: UserRole | undefined;
    let adminCalls = 0;
    let carrierCalls = 0;
    let driverCalls = 0;

    const adminData: AdminDashboardResponse = {
        totalCarriers: 10,
        totalDrivers: 20,
        totalFreights: 30,
        activeFreights: 5,
        completedFreights: 2,
        recentCarriers: [],
        recentDrivers: [],
        recentFreights: [],
    };

    const carrierData: CarrierDashboardResponse = {
        myFreights: 4,
        myActiveFreights: 2,
        myCompletedFreights: 1,
        totalPlatformFreights: 100,
        recentFreights: [],
    };

    const driverData: DriverDashboardResponse = {
        availableFreights: 6,
        myAssignedFreights: 2,
        recentFreights: [],
    };

    beforeEach(async () => {
        role = 'ADMIN';
        adminCalls = 0;
        carrierCalls = 0;
        driverCalls = 0;

        const authService = {
            currentUser: (): UserSession | null => {
                if (!role) return null;
                return {
                    id: 'user-1',
                    name: 'Ana Silva',
                    role,
                    accountType: role === 'DRIVER' ? 'DRIVER' : 'COMPANY',
                };
            },
        };

        const dashboardService = {
            getAdminDashboard: () => {
                adminCalls += 1;
                return of(adminData);
            },
            getCarrierDashboard: () => {
                carrierCalls += 1;
                return of(carrierData);
            },
            getDriverDashboard: () => {
                driverCalls += 1;
                return of(driverData);
            },
        } satisfies Pick<
            DashboardService,
            'getAdminDashboard' | 'getCarrierDashboard' | 'getDriverDashboard'
        >;

        await TestBed.configureTestingModule({
            imports: [DashboardPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: DashboardService, useValue: dashboardService },
            ],
        })
            .overrideComponent(DashboardPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should load admin dashboard for ADMIN role', () => {
        role = 'ADMIN';

        const fixture = TestBed.createComponent(DashboardPageComponent);
        fixture.detectChanges();

        const component = fixture.componentInstance;
        expect(adminCalls).toBe(1);
        expect(carrierCalls).toBe(0);
        expect(driverCalls).toBe(0);
        expect(component.adminData().totalFreights).toBe(30);
        expect(component.loading()).toBe(false);
    });

    it('should load carrier dashboard for CARRIER role', () => {
        role = 'CARRIER';

        const fixture = TestBed.createComponent(DashboardPageComponent);
        fixture.detectChanges();

        const component = fixture.componentInstance;
        expect(carrierCalls).toBe(1);
        expect(component.carrierData().myFreights).toBe(4);
        expect(component.loading()).toBe(false);
    });

    it('should load driver dashboard for DRIVER role', () => {
        role = 'DRIVER';

        const fixture = TestBed.createComponent(DashboardPageComponent);
        fixture.detectChanges();

        const component = fixture.componentInstance;
        expect(driverCalls).toBe(1);
        expect(component.driverData().availableFreights).toBe(6);
        expect(component.loading()).toBe(false);
    });

    it('should stop loading on dashboard request error', () => {
        role = 'ADMIN';

        const dashboardService = TestBed.inject(DashboardService);
        vi.spyOn(dashboardService, 'getAdminDashboard').mockReturnValue(
            throwError(() => new Error('Erro de API')),
        );

        const fixture = TestBed.createComponent(DashboardPageComponent);
        fixture.detectChanges();

        expect(fixture.componentInstance.loading()).toBe(false);
    });

    it('should return first name and status class mapping', () => {
        const fixture = TestBed.createComponent(DashboardPageComponent);
        const component = fixture.componentInstance;

        expect(component.getFirstName()).toBe('Ana');
        expect(component.statusClass('PUBLISHED')).toBe('badge-published');
        expect(component.statusClass('UNKNOWN')).toBe('');
    });
});

import { TestBed } from '@angular/core/testing';
import { throwError, of } from 'rxjs';

import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { PageResponse } from 'src/app/features/freights/models/freight.model';
import { DriverResponse } from '../../models/driver-admin.model';
import { AdminService } from '../../services/admin.service';
import { AdminDriversPageComponent } from './admin-drivers-page.component';

describe('AdminDriversPageComponent', () => {
    let listResult: PageResponse<DriverResponse>;
    let approvedId: string | undefined;
    let rejectedId: string | undefined;
    let suspendedId: string | undefined;

    beforeEach(async () => {
        approvedId = undefined;
        rejectedId = undefined;
        suspendedId = undefined;

        listResult = {
            content: [
                {
                    id: 'driver-1',
                    cpf: '12345678909',
                    fullName: 'Motorista Oaxis',
                    email: 'driver@oaxis.com',
                    status: 'PENDING',
                },
            ],
            totalElements: 1,
            totalPages: 1,
            size: 20,
            number: 0,
        };

        const adminService = {
            listDrivers: (_page: number, _size: number) => of(listResult),
            approveDriver: (id: string) => {
                approvedId = id;
                return of(listResult.content[0]);
            },
            rejectDriver: (id: string) => {
                rejectedId = id;
                return of(listResult.content[0]);
            },
            updateDriverStatus: (id: string) => {
                suspendedId = id;
                return of(listResult.content[0]);
            },
        } satisfies Pick<
            AdminService,
            'listDrivers' | 'approveDriver' | 'rejectDriver' | 'updateDriverStatus'
        >;

        vi.spyOn(SwalUtils, 'showConfirmationDialog').mockResolvedValue(true);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [AdminDriversPageComponent],
            providers: [{ provide: AdminService, useValue: adminService }],
        })
            .overrideComponent(AdminDriversPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should load drivers on init', () => {
        const fixture = TestBed.createComponent(AdminDriversPageComponent);
        fixture.detectChanges();

        expect(fixture.componentInstance.drivers()).toHaveLength(1);
        expect(fixture.componentInstance.loading()).toBe(false);
    });

    it('should approve driver after confirmation', async () => {
        const fixture = TestBed.createComponent(AdminDriversPageComponent);
        const component = fixture.componentInstance;

        component.approve(listResult.content[0]);
        await Promise.resolve();

        expect(approvedId).toBe('driver-1');
        expect(SwalUtils.showSuccessMessage).toHaveBeenCalledWith('Motorista aprovado!');
    });

    it('should reject driver after confirmation', async () => {
        const fixture = TestBed.createComponent(AdminDriversPageComponent);
        const component = fixture.componentInstance;

        component.reject(listResult.content[0]);
        await Promise.resolve();

        expect(rejectedId).toBe('driver-1');
        expect(SwalUtils.showSuccessMessage).toHaveBeenCalledWith('Motorista rejeitado.');
    });

    it('should suspend driver after confirmation', async () => {
        const fixture = TestBed.createComponent(AdminDriversPageComponent);
        const component = fixture.componentInstance;

        component.suspend(listResult.content[0]);
        await Promise.resolve();

        expect(suspendedId).toBe('driver-1');
        expect(SwalUtils.showSuccessMessage).toHaveBeenCalledWith('Motorista suspenso.');
    });

    it('should show backend error when approve fails', async () => {
        const adminService = TestBed.inject(AdminService);
        vi.spyOn(adminService, 'approveDriver').mockReturnValue(
            throwError(() => ({ error: { message: 'Erro de aprovação' } })),
        );

        const fixture = TestBed.createComponent(AdminDriversPageComponent);
        const component = fixture.componentInstance;

        component.approve(listResult.content[0]);
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Erro de aprovação');
    });
});

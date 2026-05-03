import { TestBed } from '@angular/core/testing';
import { throwError, of } from 'rxjs';

import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { PageResponse } from 'src/app/features/freights/models/freight.model';
import { CarrierResponse } from '../../models/carrier-admin.model';
import { AdminService } from '../../services/admin.service';
import { AdminCarriersPageComponent } from './admin-carriers-page.component';

describe('AdminCarriersPageComponent', () => {
    let listResult: PageResponse<CarrierResponse>;
    let listedPages: Array<{ page: number; size: number }>;
    let updateCalls: Array<{ id: string; status: string }>;

    beforeEach(async () => {
        listedPages = [];
        updateCalls = [];

        listResult = {
            content: [
                {
                    id: 'carrier-1',
                    cnpj: '12345678000199',
                    legalName: 'Oaxis Transportes',
                    email: 'contato@oaxis.com',
                    isAdmin: false,
                    status: 'ACTIVE',
                },
            ],
            totalElements: 1,
            totalPages: 1,
            size: 20,
            number: 0,
        };

        const adminService = {
            listCarriers: (page: number, size: number) => {
                listedPages.push({ page, size });
                return of(listResult);
            },
            updateCarrierStatus: (id: string, status: string) => {
                updateCalls.push({ id, status });
                return of(listResult.content[0]);
            },
        } satisfies Pick<AdminService, 'listCarriers' | 'updateCarrierStatus'>;

        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [AdminCarriersPageComponent],
            providers: [{ provide: AdminService, useValue: adminService }],
        })
            .overrideComponent(AdminCarriersPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should load carriers on init', () => {
        const fixture = TestBed.createComponent(AdminCarriersPageComponent);
        fixture.detectChanges();

        const component = fixture.componentInstance;
        expect(component.carriers()).toHaveLength(1);
        expect(component.totalElements()).toBe(1);
        expect(component.loading()).toBe(false);
        expect(listedPages).toEqual([{ page: 0, size: 20 }]);
    });

    it('should change page and reload', () => {
        const fixture = TestBed.createComponent(AdminCarriersPageComponent);
        const component = fixture.componentInstance;

        component.onPage({ pageIndex: 2, pageSize: 50, length: 0 } as never);

        expect(component.pageIndex()).toBe(2);
        expect(component.pageSize()).toBe(50);
        expect(listedPages.at(-1)).toEqual({ page: 2, size: 50 });
    });

    it('should update carrier status and reload list', () => {
        const fixture = TestBed.createComponent(AdminCarriersPageComponent);
        const component = fixture.componentInstance;

        const carrier = listResult.content[0];
        component.changeStatus(carrier, 'SUSPENDED');

        expect(updateCalls).toEqual([{ id: 'carrier-1', status: 'SUSPENDED' }]);
        expect(SwalUtils.showSuccessMessage).toHaveBeenCalledWith('Status atualizado!');
    });

    it('should handle status update errors', async () => {
        const errorMessage = 'Falha ao atualizar';
        const adminService = TestBed.inject(AdminService);

        vi.spyOn(adminService, 'updateCarrierStatus').mockReturnValue(
            throwError(() => ({ error: { message: errorMessage } })),
        );

        const fixture = TestBed.createComponent(AdminCarriersPageComponent);
        const component = fixture.componentInstance;

        component.changeStatus(listResult.content[0], 'INACTIVE');
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith(errorMessage);
    });

    it('should return CSS class by status', () => {
        const fixture = TestBed.createComponent(AdminCarriersPageComponent);
        const component = fixture.componentInstance;

        expect(component.statusClass('ACTIVE')).toBe('badge-active');
        expect(component.statusClass('SUSPENDED')).toBe('badge-suspended');
    });
});

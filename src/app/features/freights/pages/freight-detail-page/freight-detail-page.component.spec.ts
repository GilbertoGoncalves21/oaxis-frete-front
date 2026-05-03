import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { throwError, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { UserSession } from 'src/app/core/auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { FreightResponse, FreightStatus } from '../../models/freight.model';
import { FreightService } from '../../services/freight.service';
import { FreightDetailPageComponent } from './freight-detail-page.component';

describe('FreightDetailPageComponent', () => {
    let currentUser: UserSession | null;
    let loadedId: string | undefined;
    let publishedId: string | undefined;
    let cancelledId: string | undefined;
    let statusUpdateError: unknown | undefined;
    let statusUpdatePayload:
        | { id: string; status: FreightStatus; driverCpf?: string }
        | undefined;

    const freight: FreightResponse = {
        id: 'freight-1',
        code: 'FRT-001',
        carrierId: 'carrier-1',
        carrierName: 'Oaxis',
        originLocation: 'Curitiba - PR',
        destinationLocation: 'Sao Paulo - SP',
        requiresTracker: false,
        requiresVerifiedDriver: false,
        negotiable: true,
        tollIncluded: false,
        status: 'DRAFT',
        currentDriverAssigned: false,
        additionalContacts: [
            {
                id: 'contact-1',
                name: 'Ana',
                whatsapp: '5542999999999',
            },
        ],
        responsibleName: 'Carlos',
        responsibleWhatsapp: '5542998888777',
    };

    beforeEach(async () => {
        loadedId = undefined;
        publishedId = undefined;
        cancelledId = undefined;
        statusUpdateError = undefined;
        statusUpdatePayload = undefined;
        currentUser = {
            id: 'carrier-1',
            name: 'Carrier User',
            role: 'CARRIER',
            accountType: 'COMPANY',
        };

        const freightService = {
            getById: (id: string) => {
                loadedId = id;
                return of(freight);
            },
            publish: (id: string) => {
                publishedId = id;
                return of({ ...freight, status: 'PUBLISHED' as const });
            },
            cancel: (id: string) => {
                cancelledId = id;
                return of({ ...freight, status: 'CANCELLED' as const });
            },
            updateStatus: (id: string, status: FreightStatus, driverCpf?: string) => {
                statusUpdatePayload = { id, status, driverCpf };
                if (statusUpdateError) {
                    return throwError(() => statusUpdateError);
                }

                return of({ ...freight, status });
            },
        } satisfies Pick<FreightService, 'getById' | 'publish' | 'cancel' | 'updateStatus'>;

        const authService = {
            currentUser: (): UserSession | null => currentUser,
        };

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showInfoMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showConfirmationDialog').mockResolvedValue(true);

        await TestBed.configureTestingModule({
            imports: [FreightDetailPageComponent],
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { paramMap: convertToParamMap({ id: 'freight-1' }) } },
                },
                { provide: FreightService, useValue: freightService },
                { provide: AuthService, useValue: authService },
            ],
        })
            .overrideComponent(FreightDetailPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should load freight by route id on init', () => {
        const fixture = TestBed.createComponent(FreightDetailPageComponent);
        fixture.detectChanges();

        expect(loadedId).toBe('freight-1');
        expect(fixture.componentInstance.freight()?.id).toBe('freight-1');
        expect(fixture.componentInstance.loading()).toBe(false);
    });

    it('should publish freight after confirmation', async () => {
        const fixture = TestBed.createComponent(FreightDetailPageComponent);
        const component = fixture.componentInstance;

        component.freight.set(freight);
        component.publish();
        await Promise.resolve();

        expect(publishedId).toBe('freight-1');
        expect(component.freight()?.status).toBe('PUBLISHED');
        expect(SwalUtils.showSuccessMessage).toHaveBeenCalledWith('Frete publicado!');
    });

    it('should cancel freight and show cancel feedback', async () => {
        const fixture = TestBed.createComponent(FreightDetailPageComponent);
        const component = fixture.componentInstance;

        component.freight.set(freight);
        component.cancel();
        await Promise.resolve();

        expect(cancelledId).toBe('freight-1');
        expect(component.freight()?.status).toBe('CANCELLED');
    });

    it('should handle null freight on cancel', () => {
        const fixture = TestBed.createComponent(FreightDetailPageComponent);
        const component = fixture.componentInstance;

        component.freight.set(null);
        component.cancel();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith(
            'Frete não encontrado. Não é possível cancelar um frete inexistente.',
        );
    });

    it('should show driver not found when accepting freight with unknown cpf', async () => {
        const fixture = TestBed.createComponent(FreightDetailPageComponent);
        const component = fixture.componentInstance;
        const select = document.createElement('select');
        const option = document.createElement('option');

        component.freight.set({ ...freight, status: 'PUBLISHED' });
        option.value = 'ACCEPTED';
        select.appendChild(option);
        select.value = 'ACCEPTED';
        statusUpdateError = { status: 404, error: { message: 'Driver not found' } };
        vi.spyOn(SwalUtils, 'showCpfInputDialog').mockResolvedValue('12345678901');

        component.changeFreightStatus({ target: select } as unknown as Event);
        await Promise.resolve();
        await Promise.resolve();

        expect(SwalUtils.showCpfInputDialog).toHaveBeenCalledWith(
            'Atribuir Frete',
            'Informe o CPF do motorista para vincular este frete.',
        );
        expect(statusUpdatePayload).toEqual({
            id: 'freight-1',
            status: 'ACCEPTED',
            driverCpf: '12345678901',
        });
        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Motorista não encontrado.');
        expect(component.freight()?.status).toBe('PUBLISHED');
    });

    it('should evaluate edit permissions by role and status', () => {
        const fixture = TestBed.createComponent(FreightDetailPageComponent);
        const component = fixture.componentInstance;

        currentUser = {
            id: 'carrier-1',
            name: 'Carrier User',
            role: 'CARRIER',
            accountType: 'COMPANY',
        };
        expect(component.canEdit({ ...freight, status: 'DRAFT' })).toBe(true);
        expect(component.canEdit({ ...freight, status: 'COMPLETED' })).toBe(false);

        currentUser = {
            id: 'admin-1',
            name: 'Admin User',
            role: 'ADMIN',
            accountType: 'COMPANY',
        };
        expect(component.canEdit({ ...freight, status: 'DRAFT' })).toBe(false);
    });

    it('should build and open freight contacts dialog', () => {
        const fixture = TestBed.createComponent(FreightDetailPageComponent);
        const component = fixture.componentInstance;
        const openSpy = vi
            .spyOn((component as unknown as { dialog: MatDialog }).dialog, 'open')
            .mockReturnValue({} as never);

        expect(component.hasFreightContacts(freight)).toBe(true);
        expect(component.contactCountText(freight)).toBe('2 contatos operacionais');

        component.openContactDialog({ label: 'Responsável', name: 'Carlos', whatsapp: '5542998888777' });

        expect(openSpy).toHaveBeenCalledTimes(1);
    });

    it('should show load error if freight is not found', () => {
        const service = TestBed.inject(FreightService);
        vi.spyOn(service, 'getById').mockReturnValue(throwError(() => new Error('not found')));

        const fixture = TestBed.createComponent(FreightDetailPageComponent);
        fixture.detectChanges();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Frete não encontrado.');
    });
});

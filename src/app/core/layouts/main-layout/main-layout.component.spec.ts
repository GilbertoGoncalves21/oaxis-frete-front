import { TestBed } from '@angular/core/testing';

import { AuthService } from '../../auth/auth.service';
import { UserSession } from '../../auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { MainLayoutComponent } from './main-layout.component';

describe('MainLayoutComponent', () => {
    let currentUser: UserSession | null;
    let logoutCalls = 0;

    beforeEach(async () => {
        logoutCalls = 0;
        currentUser = {
            id: 'carrier-1',
            name: 'Carrier User',
            role: 'CARRIER',
            accountType: 'COMPANY',
            companyId: 'company-1',
            companyName: 'Oaxis',
            email: 'carrier@oaxis.com',
        };

        const authService = {
            currentUser: (): UserSession | null => currentUser,
            logout: (): void => {
                logoutCalls += 1;
            },
        };

        vi.spyOn(SwalUtils, 'showConfirmationDialog').mockResolvedValue(true);

        await TestBed.configureTestingModule({
            imports: [MainLayoutComponent],
            providers: [{ provide: AuthService, useValue: authService }],
        })
            .overrideComponent(MainLayoutComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should show only allowed groups and children for current role', () => {
        const fixture = TestBed.createComponent(MainLayoutComponent);
        const component = fixture.componentInstance;

        const labels = component.visibleGroups().map((group) => group.label);
        expect(labels).not.toContain('Administração');
        expect(labels).toContain('Contatos');

        const fretes = component.visibleGroups().find((group) => group.label === 'Fretes');
        const childLabels = fretes?.children?.map((child) => child.label) ?? [];
        expect(childLabels).toContain('Meus Fretes');
        expect(childLabels).not.toContain('Atribuídos');
    });

    it('should open and close a menu group', () => {
        const fixture = TestBed.createComponent(MainLayoutComponent);
        const component = fixture.componentInstance;

        component.openGroupMenu('Fretes');
        expect(component.isGroupOpen('Fretes')).toBe(true);

        component.closeGroupMenu();
        expect(component.isGroupOpen('Fretes')).toBe(false);
    });

    it('should logout after confirmation', async () => {
        const fixture = TestBed.createComponent(MainLayoutComponent);
        const component = fixture.componentInstance;

        component.logout();
        await Promise.resolve();

        expect(logoutCalls).toBe(1);
    });

    it('should return role and initial labels', () => {
        const fixture = TestBed.createComponent(MainLayoutComponent);
        const component = fixture.componentInstance;

        expect(component.getInitial('oaxis')).toBe('O');
        expect(component.getInitial('')).toBe('?');
        expect(component.getRoleLabel('ADMIN')).toBe('admin');
    });
});

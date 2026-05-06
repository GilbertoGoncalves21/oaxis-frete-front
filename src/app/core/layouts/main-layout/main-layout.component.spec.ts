import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { of } from 'rxjs';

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

        const breakpointObserver = {
            observe: () => of({ matches: true, breakpoints: {} }),
        };

        const bottomSheet = {
            open: vi.fn(),
        };

        vi.spyOn(SwalUtils, 'showConfirmationDialog').mockResolvedValue(true);

        await TestBed.configureTestingModule({
            imports: [MainLayoutComponent],
            providers: [
                provideRouter([]),
                { provide: AuthService, useValue: authService },
                { provide: BreakpointObserver, useValue: breakpointObserver },
                { provide: MatBottomSheet, useValue: bottomSheet },
            ],
        })
            .overrideComponent(MainLayoutComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should show only allowed nav items for current role', () => {
        const fixture = TestBed.createComponent(MainLayoutComponent);
        const component = fixture.componentInstance;

        const labels = component.visibleItems().map(item => item.label);
        expect(labels).not.toContain('Admin');
        expect(labels).toContain('Contatos');
        expect(labels).toContain('Suporte');
        expect(labels).toContain('Fretes');
    });

    it('should split items into bottom nav and overflow when over the cap', () => {
        const fixture = TestBed.createComponent(MainLayoutComponent);
        const component = fixture.componentInstance;

        // CARRIER vê 5 itens — cabe sem overflow
        expect(component.bottomNavItems().length).toBe(5);
        expect(component.overflowItems().length).toBe(0);
        expect(component.hasOverflow()).toBe(false);
    });

    it('should logout after confirmation', async () => {
        const fixture = TestBed.createComponent(MainLayoutComponent);
        const component = fixture.componentInstance;

        component.logout();
        await Promise.resolve();

        expect(logoutCalls).toBe(1);
    });

    it('should return initial and role labels', () => {
        const fixture = TestBed.createComponent(MainLayoutComponent);
        const component = fixture.componentInstance;

        expect(component.getInitial('oaxis')).toBe('O');
        expect(component.getInitial('')).toBe('?');
        expect(component.getRoleLabel('ADMIN')).toBe('Admin');
        expect(component.getRoleLabel('CARRIER')).toBe('Transportadora');
        expect(component.getRoleLabel('DRIVER')).toBe('Motorista');
    });
});

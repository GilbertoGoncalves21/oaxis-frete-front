import { TestBed } from '@angular/core/testing';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { Router } from '@angular/router';

import { UserSession } from '../../../auth/models/auth.model';
import { MoreMenuSheetComponent, MoreMenuSheetData } from './more-menu-sheet.component';

const USER: UserSession = {
    id: 'carrier-1',
    name: 'Oaxis',
    role: 'CARRIER',
    accountType: 'COMPANY',
    email: 'a@b.com',
};

describe('MoreMenuSheetComponent', () => {
    let dismiss: ReturnType<typeof vi.fn>;
    let navigateByUrl: ReturnType<typeof vi.fn>;
    let onLogout: ReturnType<typeof vi.fn>;
    let data: MoreMenuSheetData;

    beforeEach(async () => {
        dismiss = vi.fn();
        navigateByUrl = vi.fn();
        onLogout = vi.fn();

        data = {
            items: [
                { icon: 'admin_panel_settings', label: 'Admin', route: '/admin' },
                { icon: 'account_circle', label: 'Perfil', route: '/perfil' },
            ],
            user: USER,
            roleLabel: 'Transportadora',
            onLogout: onLogout as unknown as () => void,
        };

        await TestBed.configureTestingModule({
            imports: [MoreMenuSheetComponent],
            providers: [
                { provide: MAT_BOTTOM_SHEET_DATA, useValue: data },
                { provide: MatBottomSheetRef, useValue: { dismiss } },
                { provide: Router, useValue: { navigateByUrl } },
            ],
        }).compileComponents();
    });

    it('should navigate to the selected route and dismiss the sheet', () => {
        const fixture = TestBed.createComponent(MoreMenuSheetComponent);
        const component = fixture.componentInstance;

        component.select('/admin');

        expect(dismiss).toHaveBeenCalledTimes(1);
        expect(navigateByUrl).toHaveBeenCalledWith('/admin');
    });

    it('should dismiss the sheet and invoke the provided logout handler', () => {
        const fixture = TestBed.createComponent(MoreMenuSheetComponent);
        const component = fixture.componentInstance;

        component.logout();

        expect(dismiss).toHaveBeenCalledTimes(1);
        expect(onLogout).toHaveBeenCalledTimes(1);
    });

    it('should dismiss the sheet on close', () => {
        const fixture = TestBed.createComponent(MoreMenuSheetComponent);
        fixture.componentInstance.close();

        expect(dismiss).toHaveBeenCalledTimes(1);
    });

    it('should return the upper-case initial or ? when name is empty', () => {
        const fixture = TestBed.createComponent(MoreMenuSheetComponent);
        const component = fixture.componentInstance;

        expect(component.getInitial('oaxis')).toBe('O');
        expect(component.getInitial('')).toBe('?');
    });
});

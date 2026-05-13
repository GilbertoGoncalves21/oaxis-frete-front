import { TestBed } from '@angular/core/testing';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';

import {
    FreightStatusSheetComponent,
    FreightStatusSheetData,
} from './freight-status-sheet.component';

describe('FreightStatusSheetComponent', () => {
    let dismiss: ReturnType<typeof vi.fn>;
    let data: FreightStatusSheetData;

    beforeEach(async () => {
        dismiss = vi.fn();
        data = {
            title: 'Atualizar status',
            currentValue: 'PUBLISHED',
            options: [
                { value: 'PUBLISHED', label: 'Publicado' },
                { value: 'ACCEPTED', label: 'Aceito' },
                { value: 'CANCELLED', label: 'Cancelado' },
            ],
        };

        await TestBed.configureTestingModule({
            imports: [FreightStatusSheetComponent],
            providers: [
                { provide: MAT_BOTTOM_SHEET_DATA, useValue: data },
                { provide: MatBottomSheetRef, useValue: { dismiss } },
            ],
        }).compileComponents();
    });

    it('should dismiss without a value when current value is re-selected', () => {
        const fixture = TestBed.createComponent(FreightStatusSheetComponent);
        fixture.componentInstance.select('PUBLISHED');

        expect(dismiss).toHaveBeenCalledTimes(1);
        expect(dismiss).toHaveBeenCalledWith();
    });

    it('should dismiss with the new value when a different option is selected', () => {
        const fixture = TestBed.createComponent(FreightStatusSheetComponent);
        fixture.componentInstance.select('ACCEPTED');

        expect(dismiss).toHaveBeenCalledTimes(1);
        expect(dismiss).toHaveBeenCalledWith('ACCEPTED');
    });

    it('should dismiss on close()', () => {
        const fixture = TestBed.createComponent(FreightStatusSheetComponent);
        fixture.componentInstance.close();

        expect(dismiss).toHaveBeenCalledTimes(1);
    });

    it('should identify the currently selected option', () => {
        const fixture = TestBed.createComponent(FreightStatusSheetComponent);
        const component = fixture.componentInstance;

        expect(component.isSelected('PUBLISHED')).toBe(true);
        expect(component.isSelected('ACCEPTED')).toBe(false);
    });
});

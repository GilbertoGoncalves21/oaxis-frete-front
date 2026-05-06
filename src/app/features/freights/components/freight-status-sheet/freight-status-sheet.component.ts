import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { MatIconModule } from '@angular/material/icon';

export interface FreightStatusOption {
    value: string;
    label: string;
    icon?: string;
    description?: string;
}

export interface FreightStatusSheetData {
    title: string;
    currentValue: string;
    options: FreightStatusOption[];
}

@Component({
    selector: 'app-freight-status-sheet',
    imports: [MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './freight-status-sheet.component.html',
    styleUrl: './freight-status-sheet.component.scss',
})
export class FreightStatusSheetComponent {
    readonly data = inject<FreightStatusSheetData>(MAT_BOTTOM_SHEET_DATA);
    private readonly sheetRef = inject(MatBottomSheetRef<FreightStatusSheetComponent, string>);

    select(value: string): void {
        if (value === this.data.currentValue) {
            this.sheetRef.dismiss();
            return;
        }
        this.sheetRef.dismiss(value);
    }

    close(): void {
        this.sheetRef.dismiss();
    }

    isSelected(value: string): boolean {
        return value === this.data.currentValue;
    }
}

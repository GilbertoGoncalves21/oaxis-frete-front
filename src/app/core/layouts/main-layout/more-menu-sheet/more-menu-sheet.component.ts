import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { UserSession } from '../../../auth/models/auth.model';

export interface MoreMenuItem {
    icon: string;
    label: string;
    route: string;
}

export interface MoreMenuSheetData {
    items: MoreMenuItem[];
    user: UserSession | null;
    roleLabel: string | null;
    onLogout: () => void;
}

@Component({
    selector: 'app-more-menu-sheet',
    imports: [MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './more-menu-sheet.component.html',
    styleUrl: './more-menu-sheet.component.scss',
})
export class MoreMenuSheetComponent {
    readonly data = inject<MoreMenuSheetData>(MAT_BOTTOM_SHEET_DATA);
    private readonly sheetRef = inject(MatBottomSheetRef<MoreMenuSheetComponent>);
    private readonly router = inject(Router);

    select(route: string): void {
        this.sheetRef.dismiss();
        this.router.navigateByUrl(route);
    }

    logout(): void {
        this.sheetRef.dismiss();
        this.data.onLogout();
    }

    close(): void {
        this.sheetRef.dismiss();
    }

    getInitial(name: string): string {
        return name ? name.charAt(0).toUpperCase() : '?';
    }
}

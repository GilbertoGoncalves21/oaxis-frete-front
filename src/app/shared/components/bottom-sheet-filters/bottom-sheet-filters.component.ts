import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-bottom-sheet-filters',
    imports: [MatIconModule, MatButtonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <header class="sheet-header">
            <strong class="sheet-title">{{ title() }}</strong>
            <button
                type="button"
                class="close-btn"
                (click)="close.emit()"
                aria-label="Fechar"
            >
                <mat-icon aria-hidden="true">close</mat-icon>
            </button>
        </header>

        <div class="sheet-body">
            <ng-content />
        </div>

        <footer class="sheet-footer">
            <button
                mat-stroked-button
                type="button"
                class="footer-btn"
                (click)="clear.emit()"
            >
                Limpar
            </button>
            <button
                mat-flat-button
                color="primary"
                type="button"
                class="footer-btn footer-btn--primary"
                (click)="apply.emit()"
            >
                Aplicar
            </button>
        </footer>
    `,
    styleUrl: './bottom-sheet-filters.component.scss',
})
export class BottomSheetFiltersComponent {
    readonly title = input<string>('Filtros');
    readonly apply = output<void>();
    readonly clear = output<void>();
    readonly close = output<void>();
}

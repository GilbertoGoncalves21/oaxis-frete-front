import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-action-fab',
    imports: [MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <button
            type="button"
            class="fab"
            [class.fab--extended]="!!label()"
            (click)="action.emit()"
            [attr.aria-label]="label() ?? icon()"
        >
            <mat-icon aria-hidden="true">{{ icon() }}</mat-icon>
            @if (label(); as l) {
                <span class="fab-label">{{ l }}</span>
            }
        </button>
    `,
    styleUrl: './action-fab.component.scss',
})
export class ActionFabComponent {
    readonly icon = input<string>('add');
    readonly label = input<string | null>(null);
    readonly action = output<void>();
}

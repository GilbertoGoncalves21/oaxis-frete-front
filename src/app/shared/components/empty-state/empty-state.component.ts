import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-empty-state',
    imports: [MatIconModule, MatButtonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div class="empty">
            <mat-icon class="empty-icon" aria-hidden="true">{{ icon() }}</mat-icon>
            <h2 class="empty-title">{{ title() }}</h2>
            @if (description(); as desc) {
                <p class="empty-desc">{{ desc }}</p>
            }
            @if (actionLabel(); as label) {
                <button
                    mat-flat-button
                    color="primary"
                    type="button"
                    class="empty-action"
                    (click)="action.emit()"
                >
                    {{ label }}
                </button>
            }
        </div>
    `,
    styleUrl: './empty-state.component.scss',
})
export class EmptyStateComponent {
    readonly icon = input<string>('inbox');
    readonly title = input.required<string>();
    readonly description = input<string | null>(null);
    readonly actionLabel = input<string | null>(null);
    readonly action = output<void>();
}

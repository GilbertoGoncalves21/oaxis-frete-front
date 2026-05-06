import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type StatusVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

@Component({
    selector: 'app-status-badge',
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <span class="badge" [class]="'badge--' + variant()" [attr.aria-label]="ariaLabel()">
            @if (icon(); as iconName) {
                <span class="dot" aria-hidden="true">{{ iconName }}</span>
            }
            <ng-content />
        </span>
    `,
    styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
    readonly variant = input<StatusVariant>('neutral');
    readonly icon = input<string | null>(null);
    readonly label = input<string | null>(null);

    readonly ariaLabel = computed(() => this.label() ?? null);
}

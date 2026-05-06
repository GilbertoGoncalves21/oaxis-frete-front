import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-mobile-list-card',
    imports: [MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <article class="card" [class.card--expanded]="open()">
            <button
                type="button"
                class="card-head"
                [attr.aria-expanded]="open()"
                [disabled]="!expandable()"
                (click)="toggle()"
            >
                <div class="head-text">
                    <strong class="head-title">{{ title() }}</strong>
                    @if (subtitle(); as sub) {
                        <span class="head-subtitle">{{ sub }}</span>
                    }
                </div>
                <div class="head-meta">
                    <ng-content select="[slot=meta]" />
                    @if (expandable()) {
                        <mat-icon class="chev" aria-hidden="true">
                            {{ open() ? 'expand_less' : 'expand_more' }}
                        </mat-icon>
                    }
                </div>
            </button>

            @if (open() || !expandable()) {
                <div class="card-body">
                    <ng-content />
                </div>

                <div class="card-actions">
                    <ng-content select="[slot=actions]" />
                </div>
            }
        </article>
    `,
    styleUrl: './mobile-list-card.component.scss',
})
export class MobileListCardComponent {
    readonly title = input.required<string>();
    readonly subtitle = input<string | null>(null);
    readonly expandable = input<boolean>(true);
    readonly defaultOpen = input<boolean>(false);

    private readonly _open = signal<boolean>(false);
    readonly open = this._open.asReadonly();

    constructor() {
        // sincroniza com defaultOpen no init
        queueMicrotask(() => this._open.set(this.defaultOpen() || !this.expandable()));
    }

    toggle(): void {
        if (!this.expandable()) return;
        this._open.update(v => !v);
    }
}

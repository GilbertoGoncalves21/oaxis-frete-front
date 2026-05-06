import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

export interface SegmentOption<T = string> {
    value: T;
    label: string;
    icon?: string;
    badge?: number | string | null;
}

@Component({
    selector: 'app-segmented-control',
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div class="segmented" role="tablist" [attr.aria-label]="ariaLabel()">
            @for (opt of options(); track opt.value) {
                <button
                    type="button"
                    class="segment"
                    [class.segment--active]="opt.value === value()"
                    role="tab"
                    [attr.aria-selected]="opt.value === value()"
                    (click)="select(opt.value)"
                >
                    <span class="seg-label">{{ opt.label }}</span>
                    @if (opt.badge != null && opt.badge !== '' && opt.badge !== 0) {
                        <span class="seg-badge">{{ opt.badge }}</span>
                    }
                </button>
            }
        </div>
    `,
    styleUrl: './segmented-control.component.scss',
})
export class SegmentedControlComponent<T = string> {
    readonly options = input.required<SegmentOption<T>[]>();
    readonly value = input.required<T>();
    readonly ariaLabel = input<string>('Filtros');
    readonly valueChange = output<T>();

    select(value: T): void {
        if (value === this.value()) return;
        this.valueChange.emit(value);
    }

    readonly hasActive = computed(() =>
        this.options().some(o => o.value === this.value())
    );
}

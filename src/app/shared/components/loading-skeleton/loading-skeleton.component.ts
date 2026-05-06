import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
    selector: 'app-loading-skeleton',
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div class="skeleton-stack" [attr.aria-busy]="true" aria-label="Carregando">
            @for (_ of placeholders(); track $index) {
                <div class="skeleton-row" [style.width.%]="randomWidth($index)"></div>
            }
        </div>
    `,
    styleUrl: './loading-skeleton.component.scss',
})
export class LoadingSkeletonComponent {
    readonly rows = input<number>(3);

    readonly placeholders = computed(() => Array.from({ length: this.rows() }));

    randomWidth(idx: number): number {
        const widths = [100, 88, 95, 76, 92, 84];
        return widths[idx % widths.length];
    }
}

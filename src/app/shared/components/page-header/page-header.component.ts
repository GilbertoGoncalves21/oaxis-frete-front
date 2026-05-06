import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
    selector: 'app-page-header',
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <header class="page-header">
            <div class="head-text">
                <h1 class="title">{{ title() }}</h1>
                @if (subtitle(); as sub) {
                    <p class="subtitle">{{ sub }}</p>
                }
            </div>
            <div class="head-action">
                <ng-content />
            </div>
        </header>
    `,
    styleUrl: './page-header.component.scss',
})
export class PageHeaderComponent {
    readonly title = input.required<string>();
    readonly subtitle = input<string | null>(null);
}

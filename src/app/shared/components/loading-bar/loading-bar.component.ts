import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
    selector: 'app-loading-bar',
    imports: [MatProgressBarModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        @if (loadingService.isLoading()) {
            <mat-progress-bar
                class="loading-bar"
                mode="indeterminate"
                aria-label="Carregando"
            />
        }
    `,
    styleUrl: './loading-bar.component.scss',
})
export class LoadingBarComponent {
    protected readonly loadingService = inject(LoadingService);
}

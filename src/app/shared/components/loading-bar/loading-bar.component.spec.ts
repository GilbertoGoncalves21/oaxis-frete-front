import { TestBed } from '@angular/core/testing';

import { LoadingService } from 'src/app/core/services/loading.service';
import { LoadingBarComponent } from './loading-bar.component';

describe('LoadingBarComponent', () => {
    let loadingService: LoadingService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LoadingBarComponent],
        }).compileComponents();
        loadingService = TestBed.inject(LoadingService);
        loadingService.reset();
    });

    afterEach(() => {
        loadingService.reset();
    });

    it('should not render the progress bar when not loading', () => {
        const fixture = TestBed.createComponent(LoadingBarComponent);
        fixture.detectChanges();

        const bar = fixture.nativeElement.querySelector('mat-progress-bar');
        expect(bar).toBeNull();
    });

    it('should render the progress bar while loading', () => {
        const fixture = TestBed.createComponent(LoadingBarComponent);
        loadingService.start();
        fixture.detectChanges();

        const bar = fixture.nativeElement.querySelector('mat-progress-bar');
        expect(bar).not.toBeNull();
    });

    it('should hide the bar again once loading stops', () => {
        const fixture = TestBed.createComponent(LoadingBarComponent);
        loadingService.start();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('mat-progress-bar')).not.toBeNull();

        loadingService.stop();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('mat-progress-bar')).toBeNull();
    });
});

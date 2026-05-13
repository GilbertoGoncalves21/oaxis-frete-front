import { TestBed } from '@angular/core/testing';

import { LoadingSkeletonComponent } from './loading-skeleton.component';

describe('LoadingSkeletonComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LoadingSkeletonComponent],
        }).compileComponents();
    });

    it('should render the default number of rows (3)', () => {
        const fixture = TestBed.createComponent(LoadingSkeletonComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelectorAll('.skeleton-row').length).toBe(3);
    });

    it('should render the configured number of rows', () => {
        const fixture = TestBed.createComponent(LoadingSkeletonComponent);
        fixture.componentRef.setInput('rows', 5);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelectorAll('.skeleton-row').length).toBe(5);
    });

    it('should mark the wrapper as aria-busy', () => {
        const fixture = TestBed.createComponent(LoadingSkeletonComponent);
        fixture.detectChanges();

        const stack = fixture.nativeElement.querySelector('.skeleton-stack');
        expect(stack.getAttribute('aria-busy')).toBe('true');
    });

    it('should pick a width from the predefined widths list', () => {
        const fixture = TestBed.createComponent(LoadingSkeletonComponent);
        const allowedWidths = [100, 88, 95, 76, 92, 84];

        expect(allowedWidths).toContain(fixture.componentInstance.randomWidth(0));
        expect(allowedWidths).toContain(fixture.componentInstance.randomWidth(7));
    });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { BottomSheetFiltersComponent } from './bottom-sheet-filters.component';

@Component({
    imports: [BottomSheetFiltersComponent],
    template: `
        <app-bottom-sheet-filters
            [title]="title"
            (apply)="onApply()"
            (clear)="onClear()"
            (close)="onClose()"
        >
            <p class="body-content">filters body</p>
        </app-bottom-sheet-filters>
    `,
})
class HostComponent {
    title = 'Filtros';
    applyCount = 0;
    clearCount = 0;
    closeCount = 0;
    onApply(): void {
        this.applyCount += 1;
    }
    onClear(): void {
        this.clearCount += 1;
    }
    onClose(): void {
        this.closeCount += 1;
    }
}

describe('BottomSheetFiltersComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HostComponent],
        }).compileComponents();
    });

    it('should render the configured title', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.title = 'Filtros de fretes';
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.sheet-title').textContent.trim()).toBe(
            'Filtros de fretes',
        );
    });

    it('should project body content', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.sheet-body .body-content')).not.toBeNull();
    });

    it('should emit close, clear, and apply when their buttons are clicked', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();
        const host = fixture.componentInstance;

        (fixture.nativeElement.querySelector('.close-btn') as HTMLButtonElement).click();
        expect(host.closeCount).toBe(1);

        const footerButtons: HTMLButtonElement[] = Array.from(
            fixture.nativeElement.querySelectorAll('.footer-btn'),
        );
        footerButtons[0].click();
        expect(host.clearCount).toBe(1);

        footerButtons[1].click();
        expect(host.applyCount).toBe(1);
    });
});

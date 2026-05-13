import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
    SegmentedControlComponent,
    SegmentOption,
} from './segmented-control.component';

type Tab = 'open' | 'closed' | 'all';

@Component({
    imports: [SegmentedControlComponent],
    template: `
        <app-segmented-control
            [options]="options"
            [value]="value"
            (valueChange)="onChange($event)"
        />
    `,
})
class HostComponent {
    options: SegmentOption<Tab>[] = [
        { value: 'open', label: 'Abertas', badge: 3 },
        { value: 'closed', label: 'Fechadas', badge: 0 },
        { value: 'all', label: 'Todas' },
    ];
    value: Tab = 'open';
    lastChange: Tab | null = null;
    onChange(v: Tab): void {
        this.lastChange = v;
    }
}

describe('SegmentedControlComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HostComponent],
        }).compileComponents();
    });

    it('should mark the selected segment as active', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        const segments: HTMLButtonElement[] = Array.from(
            fixture.nativeElement.querySelectorAll('.segment'),
        );

        expect(segments[0].classList.contains('segment--active')).toBe(true);
        expect(segments[0].getAttribute('aria-selected')).toBe('true');
        expect(segments[1].classList.contains('segment--active')).toBe(false);
    });

    it('should render a badge only for non-zero non-empty badge values', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        const segments: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.segment'));

        expect(segments[0].querySelector('.seg-badge')?.textContent?.trim()).toBe('3');
        expect(segments[1].querySelector('.seg-badge')).toBeNull(); // badge === 0
        expect(segments[2].querySelector('.seg-badge')).toBeNull(); // badge undefined
    });

    it('should emit valueChange when a different segment is clicked', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        const segments: HTMLButtonElement[] = Array.from(
            fixture.nativeElement.querySelectorAll('.segment'),
        );
        segments[1].click();

        expect(fixture.componentInstance.lastChange).toBe('closed');
    });

    it('should not emit valueChange when the active segment is re-clicked', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        const segments: HTMLButtonElement[] = Array.from(
            fixture.nativeElement.querySelectorAll('.segment'),
        );
        segments[0].click();

        expect(fixture.componentInstance.lastChange).toBeNull();
    });
});

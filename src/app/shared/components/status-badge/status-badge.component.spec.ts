import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StatusBadgeComponent, StatusVariant } from './status-badge.component';

@Component({
    imports: [StatusBadgeComponent],
    template: `
        <app-status-badge [variant]="variant" [icon]="icon" [label]="label">
            <span class="content">Badge content</span>
        </app-status-badge>
    `,
})
class HostComponent {
    variant: StatusVariant = 'neutral';
    icon: string | null = null;
    label: string | null = null;
}

describe('StatusBadgeComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HostComponent],
        }).compileComponents();
    });

    it('should apply the variant class and project content', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.variant = 'success';
        fixture.detectChanges();

        const badge = fixture.nativeElement.querySelector('.badge');
        expect(badge.classList.contains('badge--success')).toBe(true);
        expect(fixture.nativeElement.querySelector('.content').textContent.trim()).toBe('Badge content');
    });

    it('should render the icon dot when icon input is provided', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.icon = 'check_circle';
        fixture.detectChanges();

        const dot = fixture.nativeElement.querySelector('.dot');
        expect(dot).not.toBeNull();
        expect(dot.textContent.trim()).toBe('check_circle');
    });

    it('should omit the icon dot when icon is null', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.dot')).toBeNull();
    });

    it('should expose the label as aria-label', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.label = 'Ativo';
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.badge').getAttribute('aria-label')).toBe('Ativo');
    });
});

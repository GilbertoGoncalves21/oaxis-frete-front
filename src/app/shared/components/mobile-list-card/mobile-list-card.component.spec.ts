import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MobileListCardComponent } from './mobile-list-card.component';

@Component({
    imports: [MobileListCardComponent],
    template: `
        <app-mobile-list-card
            [title]="title"
            [subtitle]="subtitle"
            [expandable]="expandable"
            [defaultOpen]="defaultOpen"
        >
            <span slot="meta" class="meta-slot">meta</span>
            <div class="body-content">body</div>
            <div slot="actions" class="actions-slot">actions</div>
        </app-mobile-list-card>
    `,
})
class HostComponent {
    title = 'Frete 1';
    subtitle: string | null = null;
    expandable = true;
    defaultOpen = false;
}

async function flushMicrotasks(): Promise<void> {
    await Promise.resolve();
}

describe('MobileListCardComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HostComponent],
        }).compileComponents();
    });

    it('should start collapsed when expandable and defaultOpen is false', async () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();
        await flushMicrotasks();
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.card-body')).toBeNull();
        expect(fixture.nativeElement.querySelector('.card-head')?.getAttribute('aria-expanded')).toBe('false');
    });

    it('should start open when defaultOpen is true', async () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.defaultOpen = true;
        fixture.detectChanges();
        await flushMicrotasks();
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.card-body')).not.toBeNull();
    });

    it('should always show the body when not expandable', async () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.expandable = false;
        fixture.detectChanges();
        await flushMicrotasks();
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.card-body')).not.toBeNull();
    });

    it('should toggle open state on click when expandable', async () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();
        await flushMicrotasks();
        fixture.detectChanges();

        (fixture.nativeElement.querySelector('.card-head') as HTMLButtonElement).click();
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.card-body')).not.toBeNull();
        expect(fixture.nativeElement.querySelector('.card-head').getAttribute('aria-expanded')).toBe('true');
    });

    it('should project content into body, meta and actions slots when open', async () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.defaultOpen = true;
        fixture.detectChanges();
        await flushMicrotasks();
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.meta-slot')).not.toBeNull();
        expect(fixture.nativeElement.querySelector('.body-content')).not.toBeNull();
        expect(fixture.nativeElement.querySelector('.actions-slot')).not.toBeNull();
    });
});

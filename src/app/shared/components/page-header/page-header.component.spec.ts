import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { PageHeaderComponent } from './page-header.component';

@Component({
    imports: [PageHeaderComponent],
    template: `
        <app-page-header [title]="title" [subtitle]="subtitle">
            <button class="cta">Ação</button>
        </app-page-header>
    `,
})
class HostComponent {
    title = 'Meus Fretes';
    subtitle: string | null = null;
}

describe('PageHeaderComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HostComponent],
        }).compileComponents();
    });

    it('should render the required title', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.title').textContent.trim()).toBe('Meus Fretes');
    });

    it('should not render subtitle when null', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.subtitle')).toBeNull();
    });

    it('should render subtitle when provided', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.subtitle = 'Em andamento';
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.subtitle').textContent.trim()).toBe('Em andamento');
    });

    it('should project content into the action slot', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.head-action .cta')).not.toBeNull();
    });
});

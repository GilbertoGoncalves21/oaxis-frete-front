import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EmptyStateComponent } from './empty-state.component';

@Component({
    imports: [EmptyStateComponent],
    template: `
        <app-empty-state
            [icon]="icon"
            [title]="title"
            [description]="description"
            [actionLabel]="actionLabel"
            (action)="onAction()"
        />
    `,
})
class HostComponent {
    icon = 'inbox';
    title = 'Nada por aqui';
    description: string | null = null;
    actionLabel: string | null = null;

    actionCount = 0;
    onAction(): void {
        this.actionCount += 1;
    }
}

describe('EmptyStateComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HostComponent],
        }).compileComponents();
    });

    it('should render icon and title', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.empty-icon').textContent.trim()).toBe('inbox');
        expect(fixture.nativeElement.querySelector('.empty-title').textContent.trim()).toBe('Nada por aqui');
    });

    it('should not render description when null', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.empty-desc')).toBeNull();
    });

    it('should render description when provided', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.description = 'Tente outros filtros';
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.empty-desc').textContent.trim()).toBe('Tente outros filtros');
    });

    it('should not render action button when actionLabel is null', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.empty-action')).toBeNull();
    });

    it('should emit action when the button is clicked', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.actionLabel = 'Criar';
        fixture.detectChanges();

        const button: HTMLButtonElement = fixture.nativeElement.querySelector('.empty-action');
        expect(button).not.toBeNull();
        button.click();

        expect(fixture.componentInstance.actionCount).toBe(1);
    });
});

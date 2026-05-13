import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ActionFabComponent } from './action-fab.component';

@Component({
    imports: [ActionFabComponent],
    template: `<app-action-fab [icon]="icon" [label]="label" (action)="onAction()" />`,
})
class HostComponent {
    icon = 'add';
    label: string | null = null;
    actionCount = 0;
    onAction(): void {
        this.actionCount += 1;
    }
}

describe('ActionFabComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HostComponent],
        }).compileComponents();
    });

    it('should render only the icon when no label is provided', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        const button: HTMLButtonElement = fixture.nativeElement.querySelector('.fab');
        expect(button.classList.contains('fab--extended')).toBe(false);
        expect(fixture.nativeElement.querySelector('.fab-label')).toBeNull();
        expect(button.getAttribute('aria-label')).toBe('add');
    });

    it('should render extended fab with label when provided', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.label = 'Novo frete';
        fixture.detectChanges();

        const button: HTMLButtonElement = fixture.nativeElement.querySelector('.fab');
        expect(button.classList.contains('fab--extended')).toBe(true);
        expect(fixture.nativeElement.querySelector('.fab-label').textContent.trim()).toBe('Novo frete');
        expect(button.getAttribute('aria-label')).toBe('Novo frete');
    });

    it('should emit action when the button is clicked', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        (fixture.nativeElement.querySelector('.fab') as HTMLButtonElement).click();
        expect(fixture.componentInstance.actionCount).toBe(1);
    });
});

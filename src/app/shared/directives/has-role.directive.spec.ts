import { Component, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AuthService } from 'src/app/core/auth/auth.service';
import { UserRole, UserSession } from 'src/app/core/auth/models/auth.model';
import { HasRoleDirective } from './has-role.directive';

@Component({
    imports: [HasRoleDirective],
    template: `<span *hasRole="role" class="protected">visible</span>`,
})
class HostComponent {
    role: UserRole | UserRole[] = [];
}

function userWithRole(role: UserRole): UserSession {
    return {
        id: 'u-1',
        name: 'User',
        role,
        accountType: role === 'DRIVER' ? 'DRIVER' : 'COMPANY',
    };
}

describe('HasRoleDirective', () => {
    let currentUser: WritableSignal<UserSession | null>;

    beforeEach(async () => {
        currentUser = signal<UserSession | null>(null);

        await TestBed.configureTestingModule({
            imports: [HostComponent],
            providers: [
                {
                    provide: AuthService,
                    useValue: { currentUser: currentUser.asReadonly() },
                },
            ],
        }).compileComponents();
    });

    it('should hide the element when user is not authenticated', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.role = 'ADMIN';
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.protected')).toBeNull();
    });

    it('should show the element when user role matches a single allowed role', () => {
        currentUser.set(userWithRole('ADMIN'));
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.role = 'ADMIN';
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.protected')).not.toBeNull();
    });

    it('should hide the element when user role does not match', () => {
        currentUser.set(userWithRole('DRIVER'));
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.role = 'ADMIN';
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.protected')).toBeNull();
    });

    it('should show the element when user role is in an allowed array', () => {
        currentUser.set(userWithRole('CARRIER'));
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.role = ['ADMIN', 'CARRIER'];
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.protected')).not.toBeNull();
    });

    it('should toggle visibility when current user changes', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.role = 'ADMIN';
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.protected')).toBeNull();

        currentUser.set(userWithRole('ADMIN'));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.protected')).not.toBeNull();

        currentUser.set(null);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.protected')).toBeNull();
    });
});

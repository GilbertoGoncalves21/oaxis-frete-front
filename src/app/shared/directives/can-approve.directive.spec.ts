import { Component, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AuthService } from 'src/app/core/auth/auth.service';
import { UserRole, UserSession } from 'src/app/core/auth/models/auth.model';
import { CanApproveDirective } from './can-approve.directive';

@Component({
    imports: [CanApproveDirective],
    template: `<span *canApprove="''" class="protected">visible</span>`,
})
class HostComponent {}

function userWithRole(role: UserRole): UserSession {
    return {
        id: 'u-1',
        name: 'User',
        role,
        accountType: role === 'DRIVER' ? 'DRIVER' : 'COMPANY',
    };
}

describe('CanApproveDirective', () => {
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

    it('should hide for unauthenticated users', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.protected')).toBeNull();
    });

    it.each(['ADMIN', 'CARRIER', 'DRIVER'] as UserRole[])(
        'should show for role %s',
        (role) => {
            currentUser.set(userWithRole(role));
            const fixture = TestBed.createComponent(HostComponent);
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector('.protected')).not.toBeNull();
        },
    );
});

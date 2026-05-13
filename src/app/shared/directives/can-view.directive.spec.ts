import { Component, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AuthService } from 'src/app/core/auth/auth.service';
import { UserRole, UserSession } from 'src/app/core/auth/models/auth.model';
import { CanViewDirective } from './can-view.directive';

@Component({
    imports: [CanViewDirective],
    template: `<span *canView="''" class="protected">visible</span>`,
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

describe('CanViewDirective', () => {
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

    it('should hide the element for unauthenticated users', () => {
        const fixture = TestBed.createComponent(HostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.protected')).toBeNull();
    });

    it('should show the element for any authenticated role', () => {
        for (const role of ['ADMIN', 'CARRIER', 'DRIVER'] as UserRole[]) {
            currentUser.set(userWithRole(role));
            const fixture = TestBed.createComponent(HostComponent);
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector('.protected')).not.toBeNull();
        }
    });
});

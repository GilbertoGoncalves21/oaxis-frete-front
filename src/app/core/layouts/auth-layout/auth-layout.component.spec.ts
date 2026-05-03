import { TestBed } from '@angular/core/testing';

import { EMPTY } from 'src/app/shared/utils';
import { AuthLayoutComponent } from './auth-layout.component';

describe('AuthLayoutComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AuthLayoutComponent],
        })
            .overrideComponent(AuthLayoutComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    it('should create', () => {
        const fixture = TestBed.createComponent(AuthLayoutComponent);
        expect(fixture.componentInstance).toBeTruthy();
    });
});

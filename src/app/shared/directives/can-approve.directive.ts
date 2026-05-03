import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { UserRole } from '../../core/auth/models/auth.model';

const APPROVE_ROLES: UserRole[] = ['ADMIN', 'CARRIER', 'DRIVER'];

@Directive({
    selector: '[canApprove]',
})
export class CanApproveDirective {
    private readonly authService = inject(AuthService);
    private readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
    private readonly vcr = inject(ViewContainerRef);
    private hasView = false;

    readonly canApprove = input<string>('');

    constructor() {
        effect(() => this.updateView());
    }

    private updateView(): void {
        const user = this.authService.currentUser();
        const shouldShow = !!user && APPROVE_ROLES.includes(user.role);

        if (shouldShow && !this.hasView) {
            this.vcr.createEmbeddedView(this.templateRef);
            this.hasView = true;
        } else if (!shouldShow && this.hasView) {
            this.vcr.clear();
            this.hasView = false;
        }
    }
}

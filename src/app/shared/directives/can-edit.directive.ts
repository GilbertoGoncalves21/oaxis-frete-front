import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { UserRole } from '../../core/auth/models/auth.model';

const EDIT_ROLES: UserRole[] = ['ADMIN', 'CARRIER', 'DRIVER'];

@Directive({
    selector: '[canEdit]',
})
export class CanEditDirective {
    private readonly authService = inject(AuthService);
    private readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
    private readonly vcr = inject(ViewContainerRef);
    private hasView = false;

    readonly canEdit = input<string>('');

    constructor() {
        effect(() => this.updateView());
    }

    private updateView(): void {
        const user = this.authService.currentUser();
        const shouldShow = !!user && EDIT_ROLES.includes(user.role);

        if (shouldShow && !this.hasView) {
            this.vcr.createEmbeddedView(this.templateRef);
            this.hasView = true;
        } else if (!shouldShow && this.hasView) {
            this.vcr.clear();
            this.hasView = false;
        }
    }
}

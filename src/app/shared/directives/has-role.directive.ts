import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { UserRole } from '../../core/auth/models/auth.model';

@Directive({
  selector: '[hasRole]',
})
export class HasRoleDirective {
  private readonly authService = inject(AuthService);
  private readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly vcr = inject(ViewContainerRef);
  private hasView = false;

  readonly hasRole = input<UserRole | UserRole[]>([]);

  constructor() {
    effect(() => this.updateView());
  }

  private updateView(): void {
    const user = this.authService.currentUser();
    const roles = this.hasRole();
    const rolesArray = Array.isArray(roles) ? roles : [roles];
    const shouldShow =
      !!user && (rolesArray.length === 0 || rolesArray.some(r => r === user.role));

    if (shouldShow && !this.hasView) {
      this.vcr.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!shouldShow && this.hasView) {
      this.vcr.clear();
      this.hasView = false;
    }
  }
}

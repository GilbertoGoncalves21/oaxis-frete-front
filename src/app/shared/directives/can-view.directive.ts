import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';

@Directive({
  selector: '[canView]',
})
export class CanViewDirective {
  private readonly authService = inject(AuthService);
  private readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly vcr = inject(ViewContainerRef);
  private hasView = false;

  readonly canView = input<string>('');

  constructor() {
    effect(() => this.updateView());
  }

  private updateView(): void {
    const user = this.authService.currentUser();
    const shouldShow = !!user;

    if (shouldShow && !this.hasView) {
      this.vcr.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!shouldShow && this.hasView) {
      this.vcr.clear();
      this.hasView = false;
    }
  }
}

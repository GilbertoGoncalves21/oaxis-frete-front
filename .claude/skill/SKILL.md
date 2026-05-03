---
name: angular-oaxis-standalone
description: 'Angular 21 standalone clean architecture skill for Oaxis/Fretebras melhorado. Use when creating, refactoring, reviewing, or debugging Angular code, components, pages, services, models, pipes, guards, interceptors, directives, utils, routing, tests, layouts, dialogs, realtime features, forms, dashboards, or any frontend code in this project. Enforces standalone architecture, Oaxis clean code rules, strict encapsulation, security, shared/utils reuse, no duplicated code, explicit typing, Vitest, Bootstrap 5, Angular Material direct imports, and REST/WebSocket integration standards.'
argument-hint: 'Describe the Angular change, feature, page, component, service, route, form, model, test, or file to work on.'
---

# Angular 21 — Oaxis Standalone Clean Architecture

Use this skill for frontend work in the Oaxis/Fretebras melhorado platform when the task touches Angular, TypeScript, standalone components, pages, services, models, pipes, directives, guards, interceptors, routing, forms, layouts, dashboards, dialogs, realtime features, notifications, WebSocket/STOMP, HTTP integration, security, tests, or reusable UI/components.

## What This Skill Produces

- Angular 21 standalone code aligned with Oaxis clean code rules.
- Feature-based architecture using `core`, `shared` and `features`.
- Components with strict encapsulation, private internal state and getters/setters when needed.
- Strong typing with no `any`.
- Reusable logic extracted to `utils`, `shared`, pipes, validators, constants or services.
- Secure HTTP integration with credentials, guards and interceptors.
- Tests using Vitest and Angular standalone testing patterns.
- Bootstrap 5-first HTML structure with minimal custom SCSS.
- Realtime features centralized through a `RealtimeService`.
- No module-based Angular architecture.

## Project Facts

- Stack: Angular 21, TypeScript strict, standalone architecture.
- Frontend build: Angular application builder with esbuild.
- Backend: Kotlin, Spring Boot 3, PostgreSQL, JWT, refresh token and HttpOnly cookies when applicable.
- API style: REST.
- Realtime: WebSocket/STOMP when required.
- UI: Bootstrap 5 as layout utility priority.
- UI components: Angular Material imported directly into standalone components only when needed.
- Alerts: SweetAlert2 through `SwalUtils`.
- Tests: Vitest.
- Hosting: Firebase Hosting when applicable.
- Main domain: freight marketplace, TMS, drivers, vehicles, trips, tracking, finance, documents, notifications and backoffice.

## Core Frontend Dependencies

Use these dependencies as the standard frontend foundation when applicable:

- Angular 21
- Angular Router
- Angular Forms / Reactive Forms
- Angular Material
- Bootstrap 5
- RxJS
- SweetAlert2
- ngx-mask
- ngx-currency
- ng2-charts
- STOMP/WebSocket client when realtime features are required
- Vitest

## When To Use

- Create or change a standalone component.
- Create or change a page.
- Create or change a service.
- Create or change a model, request or response.
- Create or change a pipe.
- Create or change a directive.
- Create or change a guard.
- Create or change an interceptor.
- Create or change routes.
- Create or change a form.
- Create or change a dialog.
- Create or change a dashboard.
- Create or change WebSocket or realtime behavior.
- Create or change shared components or utils.
- Review a change for clean code, security, duplication, typing, structure, or regression risk.
- Debug Angular failures while preserving project conventions.

## Architecture Rules

- Use Angular standalone architecture.
- Never use `NgModule`.
- Never create `app.module.ts`.
- Never create `pages.module.ts`.
- Never create `shared.module.ts`.
- Never create `material.module.ts`.
- Never use `standalone: false`.
- Every component must be standalone.
- Every pipe must be standalone.
- Every directive must be standalone.
- Import dependencies directly in the component `imports` array.
- Global providers must stay in `app.config.ts`.
- Global routes must stay in `app.routes.ts`.
- Feature routes must stay inside the feature folder.
- Each main feature must have its own `<feature>.routes.ts`.
- Lazy loading is mandatory for main features.
- Layouts must be standalone components.
- Guards should be functional.
- Interceptors should be functional.
- Services must use `providedIn: 'root'`.
- Shared components must be imported directly where used.
- Core must not depend on features.
- Shared must not depend on features.
- One feature must not depend on another feature's internal implementation.

## Folder Structure

Use this folder structure as the preferred standard:

```txt
src/app/
├── app.component.ts
├── app.component.html
├── app.component.scss
├── app.component.spec.ts
├── app.config.ts
├── app.routes.ts
│
├── core/
│   ├── auth/
│   │   ├── auth.service.ts
│   │   ├── auth.service.spec.ts
│   │   ├── models/
│   │   │   └── auth.model.ts
│   │   └── utils/
│   │       └── auth-token.util.ts
│   │
│   ├── guards/
│   │   ├── auth.guard.ts
│   │   ├── login.guard.ts
│   │   ├── permission.guard.ts
│   │   └── index.ts
│   │
│   ├── interceptors/
│   │   ├── auth.interceptor.ts
│   │   ├── error.interceptor.ts
│   │   ├── loading.interceptor.ts
│   │   └── index.ts
│   │
│   ├── layouts/
│   │   ├── auth-layout/
│   │   │   ├── auth-layout.component.ts
│   │   │   ├── auth-layout.component.html
│   │   │   ├── auth-layout.component.scss
│   │   │   └── auth-layout.component.spec.ts
│   │   └── main-layout/
│   │       ├── main-layout.component.ts
│   │       ├── main-layout.component.html
│   │       ├── main-layout.component.scss
│   │       └── main-layout.component.spec.ts
│   │
│   ├── services/
│   │   ├── permission.service.ts
│   │   ├── permission.service.spec.ts
│   │   ├── realtime.service.ts
│   │   ├── realtime.service.spec.ts
│   │   ├── storage.service.ts
│   │   └── storage.service.spec.ts
│   │
│   └── utils/
│       ├── index.ts
│       └── token.util.ts
│
├── features/
│   ├── login/
│   │   ├── pages/
│   │   │   └── login-page/
│   │   │       ├── login-page.component.ts
│   │   │       ├── login-page.component.html
│   │   │       ├── login-page.component.scss
│   │   │       └── login-page.component.spec.ts
│   │   ├── services/
│   │   ├── models/
│   │   └── login.routes.ts
│   │
│   ├── dashboard/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   ├── models/
│   │   └── dashboard.routes.ts
│   │
│   ├── freights/
│   │   ├── pages/
│   │   │   ├── freight-list/
│   │   │   ├── freight-profile/
│   │   │   └── freight-details/
│   │   ├── components/
│   │   ├── services/
│   │   ├── models/
│   │   ├── utils/
│   │   └── freights.routes.ts
│   │
│   ├── drivers/
│   ├── vehicles/
│   ├── proposals/
│   ├── trips/
│   ├── tracking/
│   ├── finance/
│   ├── documents/
│   ├── notifications/
│   ├── reports/
│   └── settings/
│
└── shared/
    ├── components/
    │   ├── confirm-dialog/
    │   ├── document-list/
    │   ├── edit-name-dialog/
    │   ├── empty-state/
    │   ├── loading/
    │   └── page-header/
    │
    ├── directives/
    │   ├── can-edit.directive.ts
    │   ├── has-permission.directive.ts
    │   └── index.ts
    │
    ├── models/
    │   ├── index.ts
    │   ├── page-response.model.ts
    │   └── pagination.model.ts
    │
    ├── pipes/
    │   ├── document.pipe.ts
    │   ├── money.pipe.ts
    │   └── index.ts
    │
    ├── styles/
    │   └── _page-list.scss
    │
    └── utils/
        ├── constants/
        │   ├── endpoint.constants.ts
        │   ├── message.constants.ts
        │   ├── route.constants.ts
        │   ├── status.constants.ts
        │   └── string.constants.ts
        ├── formatters/
        │   ├── currency-formatter.util.ts
        │   ├── date-formatter.util.ts
        │   └── document-formatter.util.ts
        ├── swal/
        │   └── swal.utils.ts
        ├── validators/
        │   ├── document.validator.ts
        │   ├── password.validator.ts
        │   └── phone.validator.ts
        └── index.ts
```

## Route Structure

### Global Routes

Use `app.routes.ts` for application-level routes.

```ts
import { Routes } from '@angular/router';

import { authGuard } from './core/guards';
import { loginGuard } from './core/guards';
import { AuthLayoutComponent } from './core/layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './core/layouts/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(routes => routes.DASHBOARD_ROUTES)
      },
      {
        path: 'freights',
        loadChildren: () =>
          import('./features/freights/freights.routes').then(routes => routes.FREIGHTS_ROUTES)
      },
      {
        path: 'drivers',
        loadChildren: () =>
          import('./features/drivers/drivers.routes').then(routes => routes.DRIVERS_ROUTES)
      },
      {
        path: 'vehicles',
        loadChildren: () =>
          import('./features/vehicles/vehicles.routes').then(routes => routes.VEHICLES_ROUTES)
      },
      {
        path: 'trips',
        loadChildren: () =>
          import('./features/trips/trips.routes').then(routes => routes.TRIPS_ROUTES)
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      }
    ]
  },
  {
    path: '',
    component: AuthLayoutComponent,
    canActivate: [loginGuard],
    children: [
      {
        path: 'login',
        loadChildren: () =>
          import('./features/login/login.routes').then(routes => routes.LOGIN_ROUTES)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
```

### Feature Routes

Each feature must have its own route file.

```txt
src/app/features/freights/freights.routes.ts
```

```ts
import { Routes } from '@angular/router';

export const FREIGHTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/freight-list/freight-list.component').then(component => component.FreightListComponent)
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/freight-profile/freight-profile.component').then(component => component.FreightProfileComponent)
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/freight-details/freight-details.component').then(component => component.FreightDetailsComponent)
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./pages/freight-profile/freight-profile.component').then(component => component.FreightProfileComponent)
  }
];
```

## Global Configuration

Use `app.config.ts` for global providers.

```ts
import { ApplicationConfig } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors';
import { errorInterceptor } from './core/interceptors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),
    provideHttpClient(
      withInterceptors([
        authInterceptor,
        errorInterceptor
      ])
    ),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled'
      })
    )
  ]
};
```

## Encapsulation Rules

- Class properties must be private by default.
- Internal properties must use `_` as prefix.
- Do not expose public properties without a real need.
- When a property must be read outside the class, use a getter.
- When a property must be changed outside the class, use a setter.
- Setters must only exist when external write access is truly required.
- Getters and setters must have clear names without `_`.
- Do not create public properties only for convenience.
- Angular `@Input()` and `@Output()` are natural exceptions.
- Signals representing internal state must be private.
- Signals that must be read in templates should be exposed through getters when appropriate.
- Never manipulate internal state directly outside the class.

Example:

```ts
export class FreightListComponent {
  private _freights: FreightResponse[] = [];
  private _isLoading: boolean = false;

  get freights(): FreightResponse[] {
    return this._freights;
  }

  get isLoading(): boolean {
    return this._isLoading;
  }

  private loadFreights(): void {
    this._isLoading = true;
  }
}
```

Example with setter only when required:

```ts
import { EMPTY } from 'src/app/shared/utils';

export class FreightFilterComponent {
  private _searchTerm: string = EMPTY;

  get searchTerm(): string {
    return this._searchTerm;
  }

  set searchTerm(value: string) {
    this._searchTerm = value.trim();
  }
}
```

## Class Organization Rules

Inside classes, use this order:

1. Private fields
2. Public fields
3. Constructor
4. Getters
5. Setters
6. Public methods
7. Private methods

Inside each group, keep alphabetical ordering when it does not harm readability or framework requirements.

Mandatory rules:

- Public methods must come before private methods.
- Private methods must stay at the bottom.
- Private fields must come before public fields.
- Do not mix responsibilities.
- Do not create large methods.
- Do not create large components.
- Do not duplicate logic.

## TypeScript Rules

- Always use explicit typing.
- Never use `any`.
- Never use implicit types when the type may become ambiguous.
- Never use generic objects without an interface.
- Create interfaces for requests.
- Create interfaces for responses.
- Create enums or constants for statuses.
- Do not duplicate types.
- Avoid `unknown` unless there is a real technical reason.
- Avoid type assertions unless unavoidable.
- Do not use public mutable state without a clear reason.
- Do not use names like `data`, `obj`, `item`, `tmp`, `value` without clear context.

## Naming Rules

- Never use abbreviations.
- Never use one-letter names.
- Never use `evt`, `resp`, `obj`, `arr`, `btn`, `cfg`, `tmp`.
- Use complete and descriptive names.
- Use `event`, `response`, `object`, `items`, `button`, `configuration`, `temporaryValue`.
- Variable names must explain intention.
- Method names must explain action.
- Boolean names must indicate state, for example `isLoading`, `hasError`, `canEdit`.
- Component names must clearly represent their UI responsibility.
- Service names must clearly represent their domain responsibility.

## String and Constant Rules

- Never use `''` directly.
- Use `EMPTY` from `src/app/shared/utils`.
- Never duplicate texts.
- Never duplicate messages.
- Never duplicate statuses.
- Never duplicate routes.
- Never duplicate endpoint strings.
- Never use magic strings.
- Reusable texts must stay in constants.
- Reusable messages must stay in constants.
- Statuses must be enums or constants.
- Reusable routes must stay in constants.
- Reusable endpoints must stay in constants.

Example:

```ts
import { EMPTY } from 'src/app/shared/utils';

private _searchTerm: string = EMPTY;
```

Recommended constants:

```ts
export const EMPTY: string = '';

export const FREIGHT_ENDPOINTS = {
  CHANGE_STATUS_TO: '/api/freights/changeStatusTo',
  GET_ALL: '/api/freights/getAll',
  GET_BY_ID: '/api/freights/getById',
  SAVE: '/api/freights/save'
} as const;
```

## Utils and Shared Rules

- Every reusable rule must be extracted to `utils`.
- Every reusable constant must be extracted to `shared/utils/constants`.
- Every reusable validation must be extracted to `shared/utils/validators`.
- Every reusable formatting rule must be extracted to a pipe or util.
- Every component used by more than one feature must stay in `shared/components`.
- Every reusable pipe must stay in `shared/pipes`.
- Every reusable directive must stay in `shared/directives`.
- Every model used by multiple features must stay in `shared/models`.
- Do not duplicate logic between components.
- Do not duplicate logic between services.
- Do not duplicate logic between templates.
- If a function is used in more than one place, move it to a util.
- If a validation is used in more than one form, move it to a shared validator.
- If a component is used in more than one feature, move it to shared.
- Shared must not depend on a specific feature.
- Utils must contain only pure and reusable functions.

## Component Rules

- Every component must have `standalone: true`.
- Every component must use `ChangeDetectionStrategy.OnPush`.
- Every component must have separated files:
  - `.component.ts`
  - `.component.html`
  - `.component.scss`
  - `.component.spec.ts`
- Page components must stay in `features/<feature>/pages`.
- Internal feature components must stay in `features/<feature>/components`.
- Global reusable components must stay in `shared/components`.
- A component must coordinate the screen, not concentrate business rules.
- Business rules must stay in services, validators or utils.
- Do not make HTTP calls outside services.
- Do not place business logic in the template.
- Do not leave comments.
- Use `styleUrl` when there is only one SCSS file.
- Use `styleUrls` only when there is more than one style file.

Example:

```ts
import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-freight-list',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './freight-list.component.html',
  styleUrl: './freight-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FreightListComponent {
  private _isLoading: boolean = false;

  constructor(
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {
  }

  get isLoading(): boolean {
    return this._isLoading;
  }

  private finishLoading(): void {
    this._isLoading = false;
    this.changeDetectorRef.detectChanges();
  }
}
```

## Change Detection Rules

- `ChangeDetectionStrategy.OnPush` is mandatory in every component.
- When state is updated through async pipe, signal or reactive binding, do not call `detectChanges()` unnecessarily.
- When there is a manual subscribe and a private property used by the template is updated, update the view with `detectChanges()` or `markForCheck()`.
- Prefer `markForCheck()` when immediate detection is not necessary.
- Use `detectChanges()` when the project pattern requires immediate update after an async operation.
- Do not use `ChangeDetectorRef` without a real need.
- Do not use `setTimeout` to force screen updates.
- Avoid unnecessary manual subscriptions when the async pipe is cleaner.

## Template Rules

- Use `@if`, never `*ngIf`.
- Use `@for`, never `*ngFor`.
- Use `@switch`, never `[ngSwitch]`.
- Every `@for` must have `track`.
- Never use `@for` without `track`.
- Never use `<article>`.
- Avoid `<div>`.
- Prioritize `<section>`.
- Use Bootstrap 5 utility classes.
- Do not place business rules in HTML.
- Do not leave HTML comments.
- Avoid complex expressions in templates.
- Move repeated template conditions to getters, private methods or utils.

Example:

```html
<section class="container-fluid py-3">
  @if (isLoading) {
    <app-loading />
  } @else {
    <section class="row g-3">
      @for (freight of freights; track freight.id) {
        <section class="col-12">
          <app-freight-card [freight]="freight" />
        </section>
      }
    </section>
  }
</section>
```

## Style Rules

- Use Bootstrap 5 as priority.
- Use utility classes in HTML.
- Avoid custom SCSS.
- Never create custom CSS classes without a real need.
- Create SCSS only when Bootstrap cannot solve the problem.
- SCSS must be simple, short and specific.
- Do not create generic styles inside components.
- Reusable styles must stay in `shared/styles`.
- Do not duplicate custom classes.
- Do not use inline styles unless there is a justified one-off case.
- Do not use `!important` unless absolutely necessary.

## Form Rules

- Use Reactive Forms.
- Never use template-driven forms.
- Create forms with `FormBuilder`.
- Use explicit validators.
- Type forms whenever possible.
- Do not duplicate validations.
- Reusable validations must stay in `shared/utils/validators`.
- Form error messages must be reusable.
- Do not place complex validation rules in templates.
- Do not submit invalid forms.
- Mark fields as touched before showing validation errors after submit.
- Keep form creation readable and grouped by domain meaning.

## Service Rules

- Every service must use `providedIn: 'root'`.
- Feature-specific services must stay in `features/<feature>/services`.
- Global services must stay in `core/services`.
- Authentication services must stay in `core/auth`.
- HTTP services must return `Observable<T>`.
- Never subscribe inside a service, except for a justified technical case.
- Do not use `takeUntilDestroyed` in ordinary HTTP services that only return Observables.
- Subscribe must stay in the component or in a facade when one exists.
- Manual subscribe in components, directives and pipes must use `takeUntilDestroyed(this.destroyRef)`.
- Every HTTP call must use `withCredentials: true`.
- Never use `any`.
- Type request and response.
- Do not duplicate endpoints.
- Do not manually build the same URL in multiple places.
- Reusable endpoints must stay in constants.
- Do not put UI logic in services.
- Do not put business rules in components when they belong to services.

Example:

```ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { FREIGHT_ENDPOINTS } from 'src/app/shared/utils';
import { PageResponse } from 'src/app/shared/models';
import { FreightFilterRequest, FreightResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class FreightService {
  constructor(
    private readonly httpClient: HttpClient
  ) {
  }

  getAll(request: FreightFilterRequest): Observable<PageResponse<FreightResponse>> {
    return this.httpClient.post<PageResponse<FreightResponse>>(
      FREIGHT_ENDPOINTS.GET_ALL,
      request,
      {
        withCredentials: true
      }
    );
  }
}
```

## RxJS and Subscription Rules

- Services must return `Observable<T>`.
- Services must not call `subscribe()` unless there is a justified technical reason.
- Manual subscriptions in components, directives and pipes must use `takeUntilDestroyed`.
- Use `takeUntilDestroyed` from `@angular/core/rxjs-interop`.
- Inject `DestroyRef` when using `takeUntilDestroyed(this.destroyRef)`.
- Prefer the `async` pipe when the template can consume the Observable directly.
- Prefer signals or the `async` pipe for simple state consumption.
- Do not create manual `Subject<void>` destroy patterns in new Angular code.
- Do not use `ngOnDestroy` only to complete destroy subjects in new code.
- When using `OnPush`, update the view with `markForCheck()` or `detectChanges()` when a manual subscription changes private state used in the template.
- Do not use `takeUntilDestroyed` in services unless the service has a justified long-lived internal subscription, such as WebSocket, polling, cache synchronization or a framework listener.
- Do not place `takeUntilDestroyed` inside HTTP services that only return Observables.

Example:

```ts
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-freight-list',
  standalone: true,
  templateUrl: './freight-list.component.html',
  styleUrl: './freight-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FreightListComponent {
  private _isLoading: boolean = false;

  constructor(
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef,
    private readonly freightService: FreightService
  ) {
  }

  get isLoading(): boolean {
    return this._isLoading;
  }

  loadFreights(): void {
    this._isLoading = true;

    this.freightService.getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: PageResponse<FreightResponse>) => {
          this._isLoading = false;
          this.changeDetectorRef.markForCheck();
        },
        error: () => {
          this._isLoading = false;
          this.changeDetectorRef.markForCheck();
        }
      });
  }
}
```

## HTTP and Security Rules

- Use `provideHttpClient(withInterceptors([...]))` in `app.config.ts`.
- Never use `HttpClientModule`.
- Every authenticated request must use `withCredentials: true`.
- Do not save access token in `localStorage` when the backend uses HttpOnly cookies.
- Do not expose refresh token in the frontend.
- Do not log tokens in console.
- Do not log sensitive data.
- Do not show raw stack traces to users.
- Handle common errors in the global error interceptor.
- Handle specific errors in the component only when the screen requires a specific behavior.
- Protect authenticated routes with an auth guard.
- Protect login routes with a login guard.
- Validate frontend permissions for user experience.
- Do not trust only the frontend for security.
- Final authorization must be validated in the backend.
- Never leave administrative routes accessible without a guard.
- Never leave critical action buttons visible without permission validation.
- Never send passwords, tokens or sensitive data in query params.
- Never store sensitive data in session storage without a clear security reason.
- Never expose tenant/company data between users.

## Interceptor Rules

- Interceptors must stay in `core/interceptors`.
- In a new standalone project, use functional interceptors.
- Register interceptors in `app.config.ts` with `withInterceptors`.
- Never use `HTTP_INTERCEPTORS`.
- Never use `withInterceptorsFromDi()` in a new standalone project.
- Authentication interceptor must apply credentials when required.
- Error interceptor must centralize common error handling.
- Automatic refresh token behavior must be centralized.
- Do not duplicate refresh token behavior in services.
- Do not swallow errors silently.

Observation:

- In components and services, prefer constructor injection.
- In functional interceptors, `inject()` is allowed because it is the standalone Angular pattern.

Example:

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const clonedRequest = request.clone({
    withCredentials: true
  });

  return next(clonedRequest);
};
```

## Guard Rules

- Guards must stay in `core/guards`.
- In a new standalone project, use functional guards.
- Auth guard must protect internal routes.
- Login guard must redirect authenticated users.
- Permission guard must validate access by profile or permission.
- Do not place complex rules inside guards.
- Complex rules must stay in auth service or permission service.

Observation:

- In components and services, prefer constructor injection.
- In functional guards, `inject()` is allowed because it is the standalone Angular pattern.

Example:

```ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../auth/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
```

## Endpoint Rules

Follow the Oaxis API endpoint pattern when this is the backend contract:

- Use POST for `getAll`.
- Use POST for `getById`.
- Use POST for `save`.
- Use POST for `changeStatusTo`.
- Use GET for `countUnread`.
- Use POST for `markAsRead/:id`.
- Never use a different HTTP method from the established API pattern without explicit authorization.
- Centralize endpoints in constants.
- Do not duplicate endpoint strings.

Example:

```ts
export const FREIGHT_ENDPOINTS = {
  CHANGE_STATUS_TO: '/api/freights/changeStatusTo',
  GET_ALL: '/api/freights/getAll',
  GET_BY_ID: '/api/freights/getById',
  SAVE: '/api/freights/save'
} as const;
```

## SwalUtils Rules

- Use `SwalUtils` for loading.
- Use `SwalUtils` for success.
- Use `SwalUtils` for error.
- Use `SwalUtils` for warning.
- Use `SwalUtils` for confirmation.
- Do not call SweetAlert2 directly in multiple components.
- Do not duplicate alert messages.
- Reusable messages must stay in constants.
- Critical flows must ask for confirmation:
  - delete
  - cancel
  - block
  - reject
  - finalize
  - approve payment
  - approve document
  - change status

## WebSocket Rules

- Use STOMP/WebSocket for realtime features.
- Follow the `RealtimeService` pattern.
- Never use another library or approach without authorization.
- Connection must be centralized.
- Reconnect must be handled in the service.
- Components must not know STOMP technical details.
- Components must consume Observables exposed by the service.
- Use realtime for:
  - tracking
  - chat
  - notifications
  - trip status
  - operational alerts
  - tower control
- Do not open multiple connections per component.
- Do not expose data from another tenant/company through realtime channels.
- Backend must validate the topics allowed for each user.
- Do not trust client-generated topic names for authorization.

## Model Rules

- Create feature-specific models in `features/<feature>/models`.
- Create shared models in `shared/models`.
- Use interfaces for models.
- Use descriptive names.
- Never use classes for simple models.
- Never use `any`.
- Export through `index.ts` when reusable.
- Separate request from response.
- Do not reuse create request as edit request if rules differ.
- Do not create large generic models that hide the API contract.

## Pipe Rules

- Reusable pipes must stay in `shared/pipes`.
- Every pipe must be standalone.
- Every pipe must have a unit test.
- Pipes should be pure whenever possible.
- Pipes must not contain heavy business rules.
- Repeated formatting must become a pipe or util.

## Directive Rules

- Reusable directives must stay in `shared/directives`.
- Every directive must be standalone.
- Every directive must have a unit test.
- Permission directives must be simple.
- Complex permission rules must stay in a service.

## Angular Material Rules

- Never create `MaterialModule`.
- Import Angular Material modules directly in the standalone component.
- Import only what is necessary.
- Do not import unused Material components.
- Do not centralize all Material imports.
- Do not mix Material with Bootstrap without a clear visual reason.

Example:

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule
  ],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmDialogComponent {
}
```

## Test Rules

- Write unit tests for all components.
- Write unit tests for all services.
- Write unit tests for all pipes.
- Write unit tests for all directives.
- Write unit tests for all guards.
- Write unit tests for all utils.
- Use Vitest.
- Use `vi.fn()`.
- Use `vi.spyOn()`.
- Never use `jasmine.createSpy()`.
- Use `provideHttpClient()`.
- Use `provideHttpClientTesting()`.
- Never use `HttpClientTestingModule`.
- In standalone component tests, import the component itself.
- Do not declare components in `declarations`.
- Use `CUSTOM_ELEMENTS_SCHEMA` when necessary to isolate child components.
- Do not remove tests to make builds pass.
- Do not weaken assertions.
- Test permission, validation, loading, success and error rules when applicable.

Example:

```ts
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { FreightListComponent } from './freight-list.component';

describe('FreightListComponent', () => {
  let component: FreightListComponent;
  let fixture: ComponentFixture<FreightListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FreightListComponent
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ],
      schemas: [
        CUSTOM_ELEMENTS_SCHEMA
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FreightListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });
});
```

## Imports and Formatting Rules

- Keep imports organized.
- Remove unused imports.
- Do not use long relative imports when an alias is configured.
- Preserve the project formatting pattern.
- If the project uses leading commas in multiline arrays/imports, preserve that style.
- Do not reformat the whole file without need.
- Change only what is necessary.
- Do not create circular imports.
- Use barrel exports only where useful and safe.

## Barrel Export Rules

- Use `index.ts` for:
  - shared models
  - guards
  - interceptors
  - utils
  - pipes
  - directives
  - shared components
- Do not create excessive barrel exports inside page folders.
- Do not create import cycles.
- Do not hide feature boundaries with broad barrel exports.

## Comment Rules

- Never leave comments in code.
- Code must be self-explanatory.
- Names must explain intention.
- Comments can only exist when explicitly requested.
- Do not leave TODO comments.
- Do not leave FIXME comments.
- Do not leave temporary comments.
- Do not leave commented-out code.

## Responsibility Rules

- Component must not concentrate reusable rules.
- Service must not duplicate common validation rules.
- Template must not contain business rules.
- Complex formatting must not stay in HTML.
- Repeated conditions must become a private method, getter or util.
- Private methods must organize internal logic.
- Utils must contain only pure reusable functions.
- Shared must not depend on a specific feature.
- Core must not depend on features.
- Feature must not access another feature's internal structure without a clear contract.

## Procedure: Create a Page Component

1. Create folder in `src/app/features/<feature>/pages/<page-name>/`.
2. Create the four mandatory files:
   - `<page-name>.component.ts`
   - `<page-name>.component.html`
   - `<page-name>.component.scss`
   - `<page-name>.component.spec.ts`
3. Set the component as standalone.
4. Never declare the component in a module.
5. Import dependencies directly in the component `imports` array.
6. Use `ChangeDetectionStrategy.OnPush`.
7. Use Reactive Forms when the page has a form.
8. Use `@if`, `@for`, `@switch`.
9. Never use `*ngIf`, `*ngFor`, `[ngSwitch]`.
10. Create unit tests with Vitest.
11. Add the route in `<feature>.routes.ts`.
12. Use lazy loading with `loadComponent`.

## Procedure: Create a Shared Component

1. Create folder in `src/app/shared/components/<component-name>/`.
2. Create `.component.ts`, `.component.html`, `.component.scss`, `.component.spec.ts`.
3. Set `standalone: true`.
4. Export from `src/app/shared/components/index.ts`.
5. Import directly in components that use it.
6. Never create `SharedModule`.

## Procedure: Create a Service

1. Create in `src/app/features/<feature>/services/` when specific to a feature.
2. Create in `src/app/core/services/` when global.
3. Create `.service.ts` and `.service.spec.ts`.
4. Use `providedIn: 'root'`.
5. Use explicit typing.
6. Never use `any`.
7. All HTTP calls must use `withCredentials: true`.
8. Create tests with `provideHttpClient()` and `provideHttpClientTesting()`.
9. Never use `HttpClientTestingModule`.

## Procedure: Create a Model

1. Create feature-specific models in `src/app/features/<feature>/models/`.
2. Create shared models in `src/app/shared/models/`.
3. Use interfaces, not classes.
4. Use descriptive names.
5. Never use abbreviations.
6. Export from `index.ts` when reusable.

## Procedure: Create a Pipe

1. Create in `src/app/shared/pipes/<pipe-name>/`.
2. Set `standalone: true`.
3. Create `.pipe.ts` and `.pipe.spec.ts`.
4. Export from `src/app/shared/pipes/index.ts`.
5. Import directly in the component that uses it.

## Procedure: Create a Directive

1. Create in `src/app/shared/directives/<directive-name>/`.
2. Set `standalone: true`.
3. Create `.directive.ts` and `.directive.spec.ts`.
4. Export from `src/app/shared/directives/index.ts`.
5. Import directly in the component that uses it.

## Procedure: Create a Guard

1. Create in `src/app/core/guards/`.
2. Prefer functional guards.
3. Export from `src/app/core/guards/index.ts`.
4. Use `CanActivateFn`.
5. Use `inject()` only in functional guards.
6. Keep logic short and delegate complex rules to services.

## Procedure: Create an Interceptor

1. Create in `src/app/core/interceptors/`.
2. Prefer functional interceptors.
3. Export from `src/app/core/interceptors/index.ts`.
4. Use `HttpInterceptorFn`.
5. Use `inject()` only in functional interceptors.
6. Register in `app.config.ts` with `withInterceptors`.
7. Never use `HTTP_INTERCEPTORS`.
8. Never use `withInterceptorsFromDi()` in a new standalone project.

## Procedure: Create a Feature

1. Create folder in `src/app/features/<feature-name>/`.
2. Create subfolders:
   - `pages`
   - `components`
   - `services`
   - `models`
   - `utils`
3. Create `<feature-name>.routes.ts`.
4. Register lazy loading in `app.routes.ts`.
5. Never create a feature module.
6. Never declare components.
7. Every component must be standalone.
8. Every dependency must be imported directly by the component.

## Validation and Completion Expectations

Before finishing frontend work:

- The requested behavior is implemented at the root cause.
- The change is minimal and does not refactor unrelated modules.
- Standalone architecture is preserved.
- Components use `ChangeDetectionStrategy.OnPush`.
- Internal state is private and uses `_`.
- Public access is exposed through getters/setters only when needed.
- No `any` was introduced.
- No duplicated logic was introduced.
- Reusable logic was extracted to utils/shared/services/pipes/validators/constants.
- HTTP calls use `withCredentials: true`.
- Sensitive data is not logged or stored insecurely.
- Routes are protected with guards when required.
- Interceptors are registered through `app.config.ts`.
- Tests were added or updated.
- Formatting and imports are clean.
- No comments, TODOs, dead code or temporary code remain.

## Absolute Prohibitions

- Do not use `NgModule`.
- Do not use `AppModule`.
- Do not use `SharedModule`.
- Do not use `PagesModule`.
- Do not use `MaterialModule`.
- Do not use `standalone: false`.
- Do not use `RouterModule.forRoot`.
- Do not use `RouterModule.forChild`.
- Do not use `HttpClientModule`.
- Do not use `HttpClientTestingModule`.
- Do not use `HTTP_INTERCEPTORS`.
- Do not use `withInterceptorsFromDi()` in a new standalone project.
- Do not use `*ngIf`.
- Do not use `*ngFor`.
- Do not use `[ngSwitch]`.
- Do not use template-driven forms.
- Do not use `any`.
- Do not use abbreviations.
- Do not use comments.
- Do not use empty strings directly.
- Do not use `<article>`.
- Do not use `<div>`.
- Ever use `<section>` without a clear semantic reason.
- Use bootstrap utility classes instead of custom CSS whenever possible.
- Do not create custom CSS without real need.
- Do not duplicate logic.
- Do not duplicate messages.
- Do not duplicate endpoints.
- Do not duplicate validations.
- Do not create structure outside the established standard.
- Do not save tokens in `localStorage` when the backend uses HttpOnly cookies.
- Do not log sensitive data.
- Do not expose tenant/company data across users.
- The space is 4 not 2.

## Example Prompts

- `/angular-oaxis-standalone Create a standalone freight list page with filters and tests`
- `/angular-oaxis-standalone Add a functional auth guard and protect the main layout`
- `/angular-oaxis-standalone Create a freight service using withCredentials and typed DTOs`
- `/angular-oaxis-standalone Refactor this component to private state with getters and OnPush`
- `/angular-oaxis-standalone Add WebSocket notifications through RealtimeService`
- `/angular-oaxis-standalone Review this frontend change for security, duplication and project standards`

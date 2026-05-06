import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    computed,
    DestroyRef,
    inject,
    signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { filter, map, startWith } from 'rxjs/operators';
import { AuthService } from '../../auth/auth.service';
import { UserRole } from '../../auth/models/auth.model';
import { SwalUtils } from 'src/app/shared/utils';
import { MoreMenuSheetComponent } from './more-menu-sheet/more-menu-sheet.component';

interface NavItem {
    icon: string;
    label: string;
    route: string;
    roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
    { icon: 'home', label: 'Início', route: '/home' },
    { icon: 'local_shipping', label: 'Fretes', route: '/fretes' },
    { icon: 'contacts', label: 'Contatos', route: '/contatos', roles: ['ADMIN', 'CARRIER'] },
    { icon: 'support_agent', label: 'Suporte', route: '/reclamacoes', roles: ['CARRIER', 'DRIVER'] },
    { icon: 'account_circle', label: 'Perfil', route: '/perfil' },
    { icon: 'admin_panel_settings', label: 'Admin', route: '/admin/transportadoras', roles: ['ADMIN'] },
];

const TITLE_BY_PREFIX: Array<[string, string]> = [
    ['/home', 'Início'],
    ['/fretes', 'Fretes'],
    ['/contatos', 'Contatos'],
    ['/reclamacoes', 'Suporte'],
    ['/perfil', 'Perfil'],
    ['/admin', 'Administração'],
];

const MAX_BOTTOM_NAV_ITEMS = 5;

@Component({
    selector: 'app-main-layout',
    imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatButtonModule],
    templateUrl: './main-layout.component.html',
    styleUrl: './main-layout.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
    readonly authService = inject(AuthService);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);
    private readonly breakpoints = inject(BreakpointObserver);
    private readonly bottomSheet = inject(MatBottomSheet);

    readonly isDesktop = toSignal(
        this.breakpoints
            .observe(['(min-width: 1024px)'])
            .pipe(map(state => state.matches)),
        { initialValue: false }
    );

    readonly pageTitle = signal<string>('');

    readonly visibleItems = computed(() => {
        const role = this.authService.currentUser()?.role as UserRole | undefined;
        return NAV_ITEMS.filter(item => this.hasAccess(item.roles, role));
    });

    readonly bottomNavItems = computed(() => {
        const items = this.visibleItems();
        if (items.length <= MAX_BOTTOM_NAV_ITEMS) return items;
        return items.slice(0, MAX_BOTTOM_NAV_ITEMS - 1);
    });

    readonly overflowItems = computed(() => {
        const items = this.visibleItems();
        if (items.length <= MAX_BOTTOM_NAV_ITEMS) return [];
        return items.slice(MAX_BOTTOM_NAV_ITEMS - 1);
    });

    readonly hasOverflow = computed(() => this.overflowItems().length > 0);

    constructor() {
        this.router.events
            .pipe(
                filter((e): e is NavigationEnd => e instanceof NavigationEnd),
                map(e => e.urlAfterRedirects),
                startWith(this.router.url),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(url => this.pageTitle.set(this.titleFromUrl(url)));
    }

    private hasAccess(allowed: UserRole[] | undefined, role: UserRole | undefined): boolean {
        if (!allowed?.length) return true;
        return !!role && allowed.includes(role);
    }

    private titleFromUrl(url: string): string {
        const cleanUrl = url.split('?')[0];
        const found = TITLE_BY_PREFIX.find(([prefix]) => cleanUrl.startsWith(prefix));
        return found ? found[1] : 'Oaxis';
    }

    isActive(route: string): boolean {
        const url = this.router.url.split('?')[0];
        const prefix = route.split('?')[0];
        return url === prefix || url.startsWith(prefix + '/');
    }

    getInitial(name: string): string {
        return name ? name.charAt(0).toUpperCase() : '?';
    }

    getRoleLabel(role: UserRole): string {
        const labels: Record<UserRole, string> = {
            ADMIN: 'Admin',
            CARRIER: 'Transportadora',
            DRIVER: 'Motorista',
        };
        return labels[role];
    }

    openMoreMenu(): void {
        this.bottomSheet.open(MoreMenuSheetComponent, {
            data: {
                items: this.overflowItems().map(item => ({
                    icon: item.icon,
                    label: item.label,
                    route: item.route,
                })),
                user: this.authService.currentUser(),
                roleLabel: this.authService.currentUser()
                    ? this.getRoleLabel(this.authService.currentUser()!.role)
                    : null,
                onLogout: () => this.logout(),
            },
            panelClass: 'app-more-sheet',
        });
    }

    logout(): void {
        SwalUtils.showConfirmationDialog('Sair', 'Deseja realmente sair do sistema?').then(
            confirmed => {
                if (confirmed) this.authService.logout();
                this.cdr.markForCheck();
            }
        );
    }
}

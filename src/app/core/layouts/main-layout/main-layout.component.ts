import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, inject, signal } from '@angular/core';
import { Params, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../auth/auth.service';
import { UserRole } from '../../auth/models/auth.model';
import { SwalUtils } from 'src/app/shared/utils';

interface NavChild {
    label: string;
    queryParams?: Params;
    route: string;
    roles?: UserRole[];
}

interface NavGroup {
    icon: string;
    label: string;
    route?: string;
    children?: NavChild[];
    roles?: UserRole[];
}

const NAV_GROUPS: NavGroup[] = [
    {
        icon: 'dashboard',
        label: 'Início',
        route: '/home',
    },
    {
        icon: 'local_shipping',
        label: 'Fretes',
        children: [
            { label: 'Todos os Fretes', route: '/fretes', queryParams: { scope: 'all' } },
            {
                label: 'Meus Fretes',
                route: '/fretes',
                queryParams: { scope: 'mine' },
                roles: ['CARRIER'],
            },
            {
                label: 'Atribuídos',
                route: '/fretes',
                queryParams: { scope: 'assigned' },
                roles: ['DRIVER'],
            },
            { label: 'Novo Frete', route: '/fretes/novo', roles: ['ADMIN', 'CARRIER'] },
        ],
    },
    {
        icon: 'contacts',
        label: 'Contatos',
        route: '/contatos',
        roles: ['ADMIN', 'CARRIER'],
    },
    {
        icon: 'report_problem',
        label: 'Reclamações',
        route: '/reclamacoes',
        roles: ['CARRIER', 'DRIVER'],
    },
    {
        icon: 'account_circle',
        label: 'Perfil',
        route: '/perfil',
    },
    {
        icon: 'admin_panel_settings',
        label: 'Administração',
        roles: ['ADMIN'],
        children: [
            { label: 'Transportadoras', route: '/admin/transportadoras', roles: ['ADMIN'] },
            { label: 'Motoristas', route: '/admin/motoristas', roles: ['ADMIN'] },
            { label: 'Reclamações', route: '/admin/reclamacoes', roles: ['ADMIN'] },
        ],
    },
];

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
    readonly openGroupLabel = signal<string | null>(null);

    readonly visibleGroups = computed(() => {
        const role = this.authService.currentUser()?.role as UserRole | undefined;
        return NAV_GROUPS.filter((g) => this.hasAccess(g.roles, role)).map((g) => ({
            ...g,
            children: g.children?.filter((c) => this.hasAccess(c.roles, role)),
        }));
    });

    private hasAccess(
        allowedRoles: UserRole[] | undefined,
        userRole: UserRole | undefined,
    ): boolean {
        if (!allowedRoles?.length) return true;
        return !!userRole && allowedRoles.includes(userRole);
    }

    closeGroupMenu(): void {
        this.openGroupLabel.set(null);
        this.cdr.markForCheck();
    }

    getInitial(name: string): string {
        return name ? name.charAt(0).toUpperCase() : '?';
    }

    getRoleLabel(role: UserRole): string {
        const roleLabels: Record<UserRole, string> = {
            ADMIN: 'admin',
            CARRIER: 'transportadora',
            DRIVER: 'motorista',
        };
        return roleLabels[role];
    }

    isGroupOpen(groupLabel: string): boolean {
        return this.openGroupLabel() === groupLabel;
    }

    logout(): void {
        SwalUtils.showConfirmationDialog('Sair', 'Deseja realmente sair do sistema?').then(
            (confirmed) => {
                if (confirmed) this.authService.logout();
                this.cdr.markForCheck();
            },
        );
    }

    openGroupMenu(groupLabel: string): void {
        this.openGroupLabel.set(groupLabel);
        this.cdr.markForCheck();
    }
}

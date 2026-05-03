import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    DestroyRef,
    OnInit,
    computed,
    inject,
    signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import {
    catchError,
    debounceTime,
    distinctUntilChanged,
    fromEvent,
    map,
    Observable,
    of,
    startWith,
    Subject,
    switchMap,
} from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../../core/auth/auth.service';
import { CityOption } from '../../../../core/services/city.model';
import { CityService } from '../../../../core/services/city.service';
import { FreightService } from '../../services/freight.service';
import {
    FREIGHT_STATUS_LABELS,
    FreightStatus,
    FreightSummaryResponse,
    PageResponse,
    VEHICLE_TYPE_LABELS,
    VehicleType,
} from '../../models/freight.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';

interface FreightFilterOption {
    label: string;
    value: string;
}

type FreightLocationField = 'destination' | 'origin';

const CITY_SEARCH_DEBOUNCE_MS = 250;
const COLLAPSIBLE_FILTER_BREAKPOINT = 1024;
const EDITABLE_FREIGHT_STATUSES: FreightStatus[] = ['DRAFT', 'PUBLISHED'];
const DIACRITICS_REGEX = /[\u0300-\u036f]/g;

const FREIGHT_LIST_SCOPE = {
    ALL: 'all',
    ASSIGNED: 'assigned',
    MINE: 'mine',
} as const;

type FreightListScope = (typeof FREIGHT_LIST_SCOPE)[keyof typeof FREIGHT_LIST_SCOPE];

const RADIUS_FILTER_OPTIONS: FreightFilterOption[] = [
    { label: '50 km', value: '50' },
    { label: '100 km', value: '100' },
    { label: '200 km', value: '200' },
];

const VEHICLE_FILTER_TYPES: VehicleType[] = [
    'TRAILER',
    'TRUCK',
    'DOUBLE_TRAILER',
    'TRIPLE_TRAILER',
    'MEDIUM_TRUCK',
    'LIGHT_TRUCK',
    'VAN',
];

const FREIGHT_STATUS_OPTIONS: FreightFilterOption[] = [
    { label: FREIGHT_STATUS_LABELS.PUBLISHED, value: 'PUBLISHED' },
    { label: FREIGHT_STATUS_LABELS.ACCEPTED, value: 'ACCEPTED' },
    { label: FREIGHT_STATUS_LABELS.COMPLETED, value: 'COMPLETED' },
];

@Component({
    selector: 'app-freight-list-page',
    imports: [
        RouterLink,
        MatButtonModule,
        MatIconModule,
        MatPaginatorModule,
        DatePipe,
        DecimalPipe,
        CurrencyPipe,
    ],
    templateUrl: './freight-list-page.component.html',
    styleUrl: './freight-list-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FreightListPageComponent implements OnInit {
    private readonly activatedRoute = inject(ActivatedRoute);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly cityService = inject(CityService);
    private readonly destinationCitySearch = new Subject<string>();
    private readonly destroyRef = inject(DestroyRef);
    private readonly freightService = inject(FreightService);
    private hasViewportInitialized = false;
    private readonly originCitySearch = new Subject<string>();

    readonly authService = inject(AuthService);
    readonly destinationFilter = signal(EMPTY);
    readonly destinationOptions = signal<CityOption[]>([]);
    readonly emptyValue = EMPTY;
    readonly freights = signal<FreightSummaryResponse[]>([]);
    readonly filtersPanelOpen = signal(false);
    readonly loading = signal(true);
    readonly originFilter = signal(EMPTY);
    readonly originOptions = signal<CityOption[]>([]);
    readonly pageIndex = signal(0);
    readonly pageSize = signal(10);
    readonly scope = signal<FreightListScope>(FREIGHT_LIST_SCOPE.ALL);
    readonly selectedVehicleTypes = signal<string[]>([]);
    readonly totalElements = signal(0);

    readonly filteredFreights = computed<FreightSummaryResponse[]>(() =>
        this.freights().filter((freight) => this.matchesFilters(freight)),
    );
    readonly hasActiveFilters = computed<boolean>(
        () =>
            this.originFilter() !== EMPTY ||
            this.destinationFilter() !== EMPTY ||
            this.selectedVehicleTypes().length > 0,
    );
    readonly radiusOptions = RADIUS_FILTER_OPTIONS;
    readonly resultCount = computed<number>(() =>
        this.hasActiveFilters() ? this.filteredFreights().length : this.totalElements(),
    );
    readonly statusLabels = FREIGHT_STATUS_LABELS;
    readonly statusOptions = FREIGHT_STATUS_OPTIONS;
    readonly vehicleTypeOptions: FreightFilterOption[] = VEHICLE_FILTER_TYPES.map(
        (vehicleType) => ({
            label: VEHICLE_TYPE_LABELS[vehicleType],
            value: vehicleType,
        }),
    );

    get canCreateFreight(): boolean {
        return this.role === 'CARRIER';
    }

    get pageSubtitle(): string {
        if (this.scope() === FREIGHT_LIST_SCOPE.MINE) {
            return 'Gerencie os fretes cadastrados pela sua empresa.';
        }

        if (this.scope() === FREIGHT_LIST_SCOPE.ASSIGNED) {
            return 'Acompanhe as cargas vinculadas ao seu motorista.';
        }

        return 'Consulte fretes pendentes disponíveis para vínculo.';
    }

    get resultLabel(): string {
        if (this.scope() === FREIGHT_LIST_SCOPE.MINE) {
            return 'fretes cadastrados';
        }

        if (this.scope() === FREIGHT_LIST_SCOPE.ASSIGNED) {
            return 'fretes atribuídos';
        }

        return 'fretes pendentes';
    }

    get visibilityBannerText(): string {
        if (this.scope() === FREIGHT_LIST_SCOPE.MINE) {
            return 'Seus fretes cadastrados ficam reunidos aqui para gestão rápida por rota e veículo.';
        }

        if (this.scope() === FREIGHT_LIST_SCOPE.ASSIGNED) {
            return 'Fretes atribuídos ao motorista ficam reunidos aqui para acompanhamento da viagem.';
        }

        return 'Fretes pendentes ficam reunidos aqui para uma busca rápida por rota e veículo.';
    }

    get pageTitle(): string {
        if (this.scope() === FREIGHT_LIST_SCOPE.MINE) {
            return 'Meus Fretes';
        }

        if (this.scope() === FREIGHT_LIST_SCOPE.ASSIGNED) {
            return 'Fretes Atribuídos';
        }

        return 'Todos os Fretes';
    }

    get role(): string | undefined {
        return this.authService.currentUser()?.role;
    }

    canEditFreight(freight: FreightSummaryResponse): boolean {
        return (
            this.role === 'CARRIER' &&
            this.scope() === FREIGHT_LIST_SCOPE.MINE &&
            this.isResponsibleCarrier(freight) &&
            EDITABLE_FREIGHT_STATUSES.includes(freight.status)
        );
    }

    canCompleteFreight(freight: FreightSummaryResponse): boolean {
        return (
            this.role === 'DRIVER' &&
            freight.currentDriverAssigned &&
            freight.status !== 'COMPLETED' &&
            freight.status !== 'CANCELLED'
        );
    }

    canManageFreightStatus(freight: FreightSummaryResponse): boolean {
        return (
            this.role === 'CARRIER' &&
            this.isResponsibleCarrier(freight) &&
            freight.status !== 'COMPLETED' &&
            freight.status !== 'CANCELLED'
        );
    }

    changeFreightStatus(freight: FreightSummaryResponse, event: Event): void {
        const status = this.getSelectedStatus(event);
        if (!status || status === freight.status) return;

        this.confirmStatusChange(status).then((driverCpf) => {
            if (driverCpf === false) {
                this.cdr.markForCheck();
                return;
            }

            SwalUtils.showLoading(true);
            this.freightService.updateStatus(
                freight.id,
                status,
                typeof driverCpf === 'string' ? driverCpf : undefined,
            ).subscribe({
                next: () => {
                    SwalUtils.showSuccessMessage('Status atualizado.');
                    this.load();
                },
                error: (err) => {
                    SwalUtils.showErrorMessage(this.statusErrorMessage(err, status));
                    this.cdr.markForCheck();
                },
            });
        });
    }

    completeFreight(freight: FreightSummaryResponse): void {
        SwalUtils.showConfirmationDialog(
            'Finalizar Frete',
            'Deseja marcar este frete como finalizado?',
        ).then((ok) => {
            if (!ok) return;
            SwalUtils.showLoading(true);
            this.freightService.updateStatus(freight.id, 'COMPLETED').subscribe({
                next: () => {
                    SwalUtils.showSuccessMessage('Frete finalizado.');
                    this.load();
                },
                error: (err) => {
                    SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao finalizar frete.');
                    this.cdr.markForCheck();
                },
            });
        });
    }

    clearFilters(): void {
        this.destinationFilter.set(EMPTY);
        this.destinationOptions.set([]);
        this.originFilter.set(EMPTY);
        this.originOptions.set([]);
        this.selectedVehicleTypes.set([]);
        this.cdr.markForCheck();
    }

    getVehicleLabel(type: string): string {
        return (VEHICLE_TYPE_LABELS as Record<string, string>)[type] ?? type;
    }

    isVehicleTypeSelected(vehicleType: string): boolean {
        return this.selectedVehicleTypes().includes(vehicleType);
    }

    load(): void {
        this.loading.set(true);
        this.cdr.markForCheck();
        this.selectFreightRequest()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (response) => {
                    this.freights.set(response.content);
                    this.totalElements.set(response.totalElements);
                    this.loading.set(false);
                    this.cdr.markForCheck();
                },
                error: () => {
                    this.loading.set(false);
                    SwalUtils.showErrorMessage('Erro ao carregar fretes.');
                    this.cdr.markForCheck();
                },
            });
    }

    ngOnInit(): void {
        this.watchViewportForFilters();
        this.watchCitySearch('origin');
        this.watchCitySearch('destination');

        this.activatedRoute.queryParamMap
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((queryParameters) => {
                this.scope.set(this.resolveScope(queryParameters.get('scope')));
                this.pageIndex.set(0);
                this.cdr.markForCheck();
                this.load();
            });
    }

    onPage(event: PageEvent): void {
        this.pageIndex.set(event.pageIndex);
        this.pageSize.set(event.pageSize);
        this.load();
    }

    onFiltersToggle(event: Event): void {
        if (this.isDesktopViewport()) {
            return;
        }

        if (event.target instanceof HTMLDetailsElement) {
            this.filtersPanelOpen.set(event.target.open);
            this.cdr.markForCheck();
        }
    }

    setDestinationFilter(event: Event): void {
        const filterValue = this.getFilterValue(event);
        this.destinationFilter.set(filterValue);
        this.destinationCitySearch.next(filterValue);
        this.cdr.markForCheck();
    }

    setOriginFilter(event: Event): void {
        const filterValue = this.getFilterValue(event);
        this.originFilter.set(filterValue);
        this.originCitySearch.next(filterValue);
        this.cdr.markForCheck();
    }

    statusBadgeClass(status: string): string {
        return `freight-status-pill ${this.statusClass(status)}`;
    }

    statusClass(status: string): string {
        const map: Record<string, string> = {
            ACCEPTED: 'badge-accepted',
            CANCELLED: 'badge-cancelled',
            COMPLETED: 'badge-completed',
            DRAFT: 'badge-draft',
            IN_PROGRESS: 'badge-progress',
            PUBLISHED: 'badge-published',
        };
        return map[status] ?? EMPTY;
    }

    statusSelectValue(status: FreightStatus): FreightStatus | '' {
        return this.statusOptions.some((option) => option.value === status) ? status : '';
    }

    toggleVehicleType(vehicleType: string): void {
        const selectedVehicleTypes = this.selectedVehicleTypes();
        if (selectedVehicleTypes.includes(vehicleType)) {
            this.selectedVehicleTypes.set(
                selectedVehicleTypes.filter(
                    (selectedVehicleType) => selectedVehicleType !== vehicleType,
                ),
            );
            this.cdr.markForCheck();
            return;
        }

        this.selectedVehicleTypes.set([...selectedVehicleTypes, vehicleType]);
        this.cdr.markForCheck();
    }

    trackById(_: number, freight: FreightSummaryResponse): string {
        return freight.id;
    }

    private getFilterValue(event: Event): string {
        return event.target instanceof HTMLInputElement ? event.target.value : EMPTY;
    }

    private getSelectedStatus(event: Event): FreightStatus | null {
        return event.target instanceof HTMLSelectElement
            ? (event.target.value as FreightStatus)
            : null;
    }

    private isResponsibleCarrier(freight: FreightSummaryResponse): boolean {
        return this.authService.currentUser()?.id === freight.carrierId;
    }

    private matchesFilters(freight: FreightSummaryResponse): boolean {
        const originFilter = this.normalizeText(this.originFilter());
        const destinationFilter = this.normalizeText(this.destinationFilter());
        const originMatches =
            originFilter === EMPTY || this.normalizeText(freight.originLocation).includes(originFilter);
        const destinationMatches =
            destinationFilter === EMPTY ||
            this.normalizeText(freight.destinationLocation).includes(destinationFilter);
        const vehicleMatches =
            !this.selectedVehicleTypes().length ||
            this.selectedVehicleTypes().includes(freight.requiredVehicleType ?? EMPTY);

        return originMatches && destinationMatches && vehicleMatches;
    }

    private normalizeText(value: string): string {
        return value.normalize('NFD').replace(DIACRITICS_REGEX, EMPTY).toLowerCase().trim();
    }

    private resolveScope(scope: string | null): FreightListScope {
        if (scope === FREIGHT_LIST_SCOPE.MINE && this.role === 'CARRIER') {
            return FREIGHT_LIST_SCOPE.MINE;
        }

        if (scope === FREIGHT_LIST_SCOPE.ASSIGNED && this.role === 'DRIVER') {
            return FREIGHT_LIST_SCOPE.ASSIGNED;
        }

        return FREIGHT_LIST_SCOPE.ALL;
    }

    private selectFreightRequest(): Observable<PageResponse<FreightSummaryResponse>> {
        const page = this.pageIndex();
        const size = this.pageSize();

        if (this.scope() === FREIGHT_LIST_SCOPE.MINE && this.role === 'CARRIER') {
            return this.freightService.listMine(page, size);
        }

        if (this.scope() === FREIGHT_LIST_SCOPE.ASSIGNED && this.role === 'DRIVER') {
            return this.freightService.listAssigned(page, size);
        }

        return this.freightService.listPublished(page, size);
    }

    private confirmStatusChange(status: FreightStatus): Promise<boolean | string> {
        if (status === 'ACCEPTED') {
            return SwalUtils.showCpfInputDialog(
                'Atribuir Frete',
                'Informe o CPF do motorista para vincular este frete.',
            ).then((driverCpf) => driverCpf ?? false);
        }

        return SwalUtils.showConfirmationDialog(
            'Alterar Status',
            `Deseja alterar o frete para ${this.statusLabels[status]}?`,
        );
    }

    private statusErrorMessage(error: unknown, status: FreightStatus): string {
        const httpError = error as { status?: number; error?: { message?: string } };
        const message = httpError.error?.message;

        if (status === 'ACCEPTED' && (httpError.status === 404 || message === 'Driver not found')) {
            return 'Motorista não encontrado.';
        }

        return message ?? 'Erro ao alterar status.';
    }

    private setCityOptions(field: FreightLocationField, options: CityOption[]): void {
        if (field === 'origin') {
            this.originOptions.set(options);
            this.cdr.markForCheck();
            return;
        }

        this.destinationOptions.set(options);
        this.cdr.markForCheck();
    }

    private watchCitySearch(field: FreightLocationField): void {
        const search = field === 'origin' ? this.originCitySearch : this.destinationCitySearch;

        search
            .pipe(
                debounceTime(CITY_SEARCH_DEBOUNCE_MS),
                distinctUntilChanged(),
                switchMap((query) => this.cityService.search(query).pipe(catchError(() => of([])))),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe((options) => { this.setCityOptions(field, options); this.cdr.markForCheck(); });
    }

    private isDesktopViewport(): boolean {
        if (typeof window === 'undefined') {
            return true;
        }

        return window.innerWidth > COLLAPSIBLE_FILTER_BREAKPOINT;
    }

    private watchViewportForFilters(): void {
        if (typeof window === 'undefined') {
            this.filtersPanelOpen.set(true);
            return;
        }

        fromEvent(window, 'resize')
            .pipe(
                startWith(null),
                map(() => this.isDesktopViewport()),
                distinctUntilChanged(),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe((isDesktop) => {
                if (!this.hasViewportInitialized) {
                    this.filtersPanelOpen.set(isDesktop);
                    this.hasViewportInitialized = true;
                    this.cdr.markForCheck();
                    return;
                }

                if (isDesktop) {
                    this.filtersPanelOpen.set(true);
                    this.cdr.markForCheck();
                }
            });
    }
}

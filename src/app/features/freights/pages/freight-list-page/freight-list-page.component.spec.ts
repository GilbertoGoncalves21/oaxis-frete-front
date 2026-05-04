import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { UserSession } from 'src/app/core/auth/models/auth.model';
import { CityOption } from 'src/app/core/services/city.model';
import { CityService } from 'src/app/core/services/city.service';
import { EMPTY } from 'src/app/shared/utils';
import { PageResponse, FreightSummaryResponse } from '../../models/freight.model';
import { FreightService } from '../../services/freight.service';
import { FreightListPageComponent } from './freight-list-page.component';

describe('FreightListPageComponent', () => {
    let currentUser: UserSession | null;
    let lastListCall = '';
    let searchedCities: string[];

    const routeMap$ = new BehaviorSubject(convertToParamMap({ scope: 'all' }));

    const pageResponse: PageResponse<FreightSummaryResponse> = {
        content: [
            {
                id: 'freight-1',
                code: 'FRT-001',
                carrierId: 'carrier-1',
                originLocation: 'Curitiba - PR',
                destinationLocation: 'Sao Paulo - SP',
                pickupDate: '2026-05-02',
                deliveryDate: '2026-05-03',
                negotiable: true,
                status: 'PUBLISHED',
                carrierName: 'Oaxis',
                requiredVehicleType: 'TRUCK',
                requiredBodyType: 'BOX',
                requiresTracker: true,
                currentDriverAssigned: false,
            },
        ],
        totalElements: 1,
        totalPages: 1,
        size: 10,
        number: 0,
    };

    beforeEach(async () => {
        currentUser = {
            id: 'carrier-1',
            name: 'Carrier User',
            role: 'CARRIER',
            accountType: 'COMPANY',
        };
        lastListCall = '';
        searchedCities = [];

        const authService = {
            currentUser: (): UserSession | null => currentUser,
        };

        const cityService = {
            search: (query: string) => {
                searchedCities.push(query);
                return of([{ city: 'Curitiba', label: 'Curitiba - PR', state: 'PR' }]);
            },
        };

        const freightService = {
            listAll: () => {
                lastListCall = 'all';
                return of(pageResponse);
            },
            listMine: () => {
                lastListCall = 'mine';
                return of(pageResponse);
            },
            listAssigned: () => {
                lastListCall = 'assigned';
                return of(pageResponse);
            },
            listPublished: () => {
                lastListCall = 'published';
                return of(pageResponse);
            },
        } satisfies Pick<FreightService, 'listAll' | 'listMine' | 'listAssigned' | 'listPublished'>;

        await TestBed.configureTestingModule({
            imports: [FreightListPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: CityService, useValue: cityService },
                { provide: FreightService, useValue: freightService },
                { provide: ActivatedRoute, useValue: { queryParamMap: routeMap$.asObservable() } },
            ],
        })
            .overrideComponent(FreightListPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    const flushAsync = async (): Promise<void> => {
        for (let i = 0; i < 5; i += 1) {
            await Promise.resolve();
        }
    };

    it('should load pending freights for CARRIER on all scope', async () => {
        routeMap$.next(convertToParamMap({ scope: 'all' }));

        const fixture = TestBed.createComponent(FreightListPageComponent);
        fixture.detectChanges();
        await flushAsync();

        expect(lastListCall).toBe('published');
        expect(fixture.componentInstance.freights()).toHaveLength(1);
        expect(fixture.componentInstance.loading()).toBe(false);
    });

    it('should load mine scope when role is CARRIER', async () => {
        routeMap$.next(convertToParamMap({ scope: 'mine' }));

        const fixture = TestBed.createComponent(FreightListPageComponent);
        fixture.detectChanges();
        await flushAsync();

        expect(lastListCall).toBe('mine');
        expect(fixture.componentInstance.scope()).toBe('mine');
    });

    it('should fallback to all when mine scope is requested by DRIVER', async () => {
        currentUser = {
            id: 'driver-1',
            name: 'Driver User',
            role: 'DRIVER',
            accountType: 'DRIVER',
        };
        routeMap$.next(convertToParamMap({ scope: 'mine' }));

        const fixture = TestBed.createComponent(FreightListPageComponent);
        fixture.detectChanges();
        await flushAsync();

        expect(lastListCall).toBe('published');
        expect(fixture.componentInstance.scope()).toBe('all');
    });

    it('should toggle and clear filters', () => {
        const fixture = TestBed.createComponent(FreightListPageComponent);
        const component = fixture.componentInstance;

        component.toggleVehicleType('TRUCK');
        expect(component.isVehicleTypeSelected('TRUCK')).toBe(true);
        component.toggleBodyType('BOX');
        expect(component.isBodyTypeSelected('BOX')).toBe(true);

        component.setOriginFilter({ target: { value: 'Curitiba' } } as never);
        component.setDestinationFilter({ target: { value: 'Sao Paulo' } } as never);
        component.setRegionFilter({ target: { value: 'SOUTH' } } as never);
        component.setTrackerFilter({ target: { value: 'YES' } } as never);
        component.clearFilters();

        expect(component.selectedVehicleTypes()).toEqual([]);
        expect(component.selectedBodyTypes()).toEqual([]);
        expect(component.originFilter()).toBe('');
        expect(component.destinationFilter()).toBe('');
        expect(component.selectedRegion()).toBe('');
        expect(component.selectedTracker()).toBe('');
    });

    it('should search city options with debounce', () => {
        vi.useFakeTimers();

        const fixture = TestBed.createComponent(FreightListPageComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;

        const input = document.createElement('input');
        input.value = 'Curitiba';
        component.setOriginFilter({ target: input } as unknown as Event);

        vi.advanceTimersByTime(260);

        expect(searchedCities).toContain('Curitiba');
    });

    it('should expose edit capability only for carrier mine editable statuses', () => {
        routeMap$.next(convertToParamMap({ scope: 'mine' }));

        const fixture = TestBed.createComponent(FreightListPageComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;

        expect(component.canEditFreight({ ...pageResponse.content[0], status: 'DRAFT' })).toBe(true);
        expect(component.canEditFreight({ ...pageResponse.content[0], status: 'COMPLETED' })).toBe(false);
    });
});

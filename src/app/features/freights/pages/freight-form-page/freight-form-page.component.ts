import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { catchError, debounceTime, distinctUntilChanged, Observable, of, switchMap } from 'rxjs';
import { CityOption } from '../../../../core/services/city.model';
import { CityService } from '../../../../core/services/city.service';
import { ContactOption } from '../../../../core/services/contact-lookup.model';
import { ContactLookupService } from '../../../../core/services/contact-lookup.service';
import { FreightService } from '../../services/freight.service';
import {
    BODY_TYPE_LABELS,
    BodyType,
    FREIGHT_BODY_TYPE_OPTIONS,
    FREIGHT_VEHICLE_TYPE_OPTIONS,
    FreightRequest,
    FreightResponse,
    VEHICLE_TYPE_LABELS,
    VehicleType,
} from '../../models/freight.model';
import { PhoneUtils, SwalUtils } from 'src/app/shared/utils';
import { EMPTY } from 'src/app/shared/utils';

type FreightLocationField = 'origin' | 'destination';

const LOCATION_SEARCH_DEBOUNCE_MS = 250;
const LOCATION_PATTERN = /^.+\s-\s[A-Za-z]{2}$/;

@Component({
    selector: 'app-freight-form-page',
    imports: [
        RouterLink,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatAutocompleteModule,
        MatSelectModule,
        MatCheckboxModule,
        MatDatepickerModule,
        MatNativeDateModule,
    ],
    templateUrl: './freight-form-page.component.html',
    styleUrl: './freight-form-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FreightFormPageComponent implements OnInit {
    private readonly cityService = inject(CityService);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly contactLookupService = inject(ContactLookupService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly fb = inject(FormBuilder);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly freightService = inject(FreightService);

    readonly editId = signal<string | null>(null);
    readonly editingFreight = signal<FreightResponse | null>(null);
    readonly contacts = signal<ContactOption[]>([]);
    readonly loadingDestinationLocation = signal(false);
    readonly loadingContacts = signal(false);
    readonly loadingOriginLocation = signal(false);
    readonly destinationLocationOptions = signal<CityOption[]>([]);
    readonly originLocationOptions = signal<CityOption[]>([]);
    readonly saving = signal(false);
    readonly selectedContactIds = signal<ReadonlySet<string>>(new Set<string>());

    readonly vehicleTypes = FREIGHT_VEHICLE_TYPE_OPTIONS.map(
        (vehicleType): [VehicleType, string] => [vehicleType, VEHICLE_TYPE_LABELS[vehicleType]],
    );
    readonly bodyTypes = FREIGHT_BODY_TYPE_OPTIONS.map(
        (bodyType): [BodyType, string] => [bodyType, BODY_TYPE_LABELS[bodyType]],
    );

    readonly form = this.fb.nonNullable.group({
        originLocation: [EMPTY, [Validators.required, Validators.pattern(LOCATION_PATTERN)]],
        pickupDate: [EMPTY, Validators.required],
        pickupTime: [EMPTY],
        pickupAddress: [EMPTY],
        destinationLocation: [EMPTY, [Validators.required, Validators.pattern(LOCATION_PATTERN)]],
        deliveryDate: [EMPTY],
        deliveryTime: [EMPTY],
        deliveryAddress: [EMPTY],
        cargoType: [EMPTY, Validators.required],
        cargoDescription: [EMPTY],
        weightKg: [null as number | null],
        volumeM3: [null as number | null],
        merchandiseValue: [null as number | null],
        cargoNotes: [EMPTY],
        requiredVehicleType: [EMPTY as VehicleType | ''],
        requiredBodyType: [EMPTY as BodyType | ''],
        requiresTracker: [false],
        driverNotes: [EMPTY],
        freightValue: [null as number | null],
        negotiable: [false],
        advance: [null as number | null],
        balance: [null as number | null],
        tollIncluded: [false],
        paymentMethod: [EMPTY],
    });

    ngOnInit(): void {
        this.loadContacts();
        this.watchLocationSearch('origin');
        this.watchLocationSearch('destination');

        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.editId.set(id);
            this.cdr.markForCheck();
            this.freightService.getById(id).subscribe({
                next: (f) => {
                    this.editingFreight.set(f);
                    this.patchForm(f);
                    this.syncSelectedContactsFromFreight(f);
                    this.cdr.markForCheck();
                },
                error: () => {
                    SwalUtils.showErrorMessage('Frete não encontrado.');
                    this.cdr.markForCheck();
                },
            });
        }
    }

    isContactSelected(contactId: string): boolean {
        return this.selectedContactIds().has(contactId);
    }

    selectLocation(field: FreightLocationField, event: MatAutocompleteSelectedEvent): void {
        const location = this.findLocationByLabel(field, String(event.option.value));

        if (location) {
            this.patchLocation(field, location.label);
        }
    }

    syncTypedLocation(field: FreightLocationField): void {
        const location = this.normalizeLocationLabel(this.getLocationControlValue(field));

        if (location) {
            this.patchLocation(field, location);
        }
    }

    toggleContact(contact: ContactOption): void {
        const selectedContactIds = new Set(this.selectedContactIds());

        if (selectedContactIds.has(contact.id)) {
            selectedContactIds.delete(contact.id);
        } else {
            selectedContactIds.add(contact.id);
        }

        this.selectedContactIds.set(selectedContactIds);
        this.cdr.markForCheck();
    }

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            this.cdr.markForCheck();
            return;
        }

        const v = this.form.getRawValue();
        const selectedContacts = this.getSelectedContacts();
        const primaryContact = selectedContacts[0];
        const req: FreightRequest = {
            originLocation: v.originLocation,
            pickupDate: v.pickupDate,
            pickupTime: v.pickupTime || undefined,
            pickupAddress: v.pickupAddress || undefined,
            destinationLocation: v.destinationLocation,
            deliveryDate: v.deliveryDate || undefined,
            deliveryTime: v.deliveryTime || undefined,
            deliveryAddress: v.deliveryAddress || undefined,
            cargoType: v.cargoType,
            cargoDescription: v.cargoDescription || undefined,
            weightKg: v.weightKg ?? undefined,
            volumeM3: v.volumeM3 ?? undefined,
            merchandiseValue: v.merchandiseValue ?? undefined,
            cargoNotes: v.cargoNotes || undefined,
            requiredVehicleType: (v.requiredVehicleType as VehicleType) || undefined,
            requiredBodyType: (v.requiredBodyType as BodyType) || undefined,
            requiresTracker: v.requiresTracker,
            requiresVerifiedDriver: true,
            driverNotes: v.driverNotes || undefined,
            freightValue: v.freightValue ?? undefined,
            negotiable: v.negotiable,
            advance: v.advance ?? undefined,
            balance: v.balance ?? undefined,
            tollIncluded: v.tollIncluded,
            paymentMethod: v.paymentMethod || undefined,
            responsibleName: primaryContact?.name,
            responsibleJobTitle: primaryContact?.jobTitle,
            responsibleWhatsapp: primaryContact
                ? PhoneUtils.toNationalDigits(primaryContact.whatsapp)
                : undefined,
            responsibleEmail: primaryContact?.email,
            additionalContacts: this.toAdditionalContacts(selectedContacts.slice(1)),
        };

        this.saving.set(true);
        this.cdr.markForCheck();
        SwalUtils.showLoading(true);

        const op = this.editId()
            ? this.freightService.update(this.editId()!, req)
            : this.freightService.create(req);

        op.subscribe({
            next: (f) => {
                SwalUtils.showSuccessMessage(
                    this.editId() ? 'Frete atualizado!' : 'Frete criado com sucesso!',
                );
                this.saving.set(false);
                this.cdr.markForCheck();
                this.router.navigate(['/fretes', f.id]);
            },
            error: (err) => {
                SwalUtils.showErrorMessage(err.error?.message ?? 'Erro ao salvar frete.');
                this.saving.set(false);
                this.cdr.markForCheck();
            },
        });
    }

    private patchForm(f: FreightResponse): void {
        this.form.patchValue(
            {
                originLocation: f.originLocation,
                pickupDate: f.pickupDate,
                pickupTime: f.pickupTime ?? EMPTY,
                pickupAddress: f.pickupAddress ?? EMPTY,
                destinationLocation: f.destinationLocation,
                deliveryDate: f.deliveryDate ?? EMPTY,
                deliveryTime: f.deliveryTime ?? EMPTY,
                deliveryAddress: f.deliveryAddress ?? EMPTY,
                cargoType: f.cargoType ?? EMPTY,
                cargoDescription: f.cargoDescription ?? EMPTY,
                weightKg: this.toNullableNumber(f.weightKg),
                volumeM3: this.toNullableNumber(f.volumeM3),
                merchandiseValue: this.toNullableNumber(f.merchandiseValue),
                cargoNotes: f.cargoNotes ?? EMPTY,
                requiredVehicleType: isVehicleType(f.requiredVehicleType)
                    ? f.requiredVehicleType
                    : (EMPTY as ''),
                requiredBodyType: isBodyType(f.requiredBodyType) ? f.requiredBodyType : (EMPTY as ''),
                requiresTracker: f.requiresTracker ?? false,
                driverNotes: f.driverNotes ?? EMPTY,
                freightValue: this.toNullableNumber(f.freightValue),
                negotiable: f.negotiable ?? false,
                advance: this.toNullableNumber(f.advance),
                balance: this.toNullableNumber(f.balance),
                tollIncluded: f.tollIncluded ?? false,
                paymentMethod: f.paymentMethod ?? EMPTY,
            },
            { emitEvent: false },
        );
    }

    private findLocationByLabel(field: FreightLocationField, label: string): CityOption | null {
        return (
            this.getLocationOptions(field).find((location: CityOption) => location.label === label) ??
            null
        );
    }

    private getSelectedContacts(): ContactOption[] {
        const selectedContactIds = this.selectedContactIds();
        return this.contacts().filter((contact: ContactOption) => selectedContactIds.has(contact.id));
    }

    private getLocationControlValue(field: FreightLocationField): string {
        return field === 'origin'
            ? this.form.controls.originLocation.value
            : this.form.controls.destinationLocation.value;
    }

    private getLocationOptions(field: FreightLocationField): CityOption[] {
        return field === 'origin' ? this.originLocationOptions() : this.destinationLocationOptions();
    }

    private loadContacts(): void {
        this.loadingContacts.set(true);
        this.cdr.markForCheck();

        this.contactLookupService
            .list()
            .pipe(
                catchError(() => of([])),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe((contacts: ContactOption[]) => {
                this.contacts.set(contacts);
                this.loadingContacts.set(false);
                this.cdr.markForCheck();

                const editingFreight = this.editingFreight();

                if (editingFreight) {
                    this.syncSelectedContactsFromFreight(editingFreight);
                    return;
                }

                const mainContact = contacts.find((contact: ContactOption) => contact.mainContact);

                if (mainContact) {
                    this.selectedContactIds.set(new Set([mainContact.id]));
                }
                this.cdr.markForCheck();
            });
    }

    private patchLocation(field: FreightLocationField, location: string): void {
        if (field === 'origin') {
            this.form.patchValue({ originLocation: location }, { emitEvent: false });
            this.originLocationOptions.set([]);
            this.cdr.markForCheck();
            return;
        }

        this.form.patchValue({ destinationLocation: location }, { emitEvent: false });
        this.destinationLocationOptions.set([]);
        this.cdr.markForCheck();
    }

    private toAdditionalContacts(contacts: ContactOption[]): FreightRequest['additionalContacts'] {
        return contacts.map((contact: ContactOption) => ({
            name: contact.name,
            whatsapp: PhoneUtils.toNationalDigits(contact.whatsapp),
            email: contact.email,
            jobTitle: contact.jobTitle,
        }));
    }

    private syncSelectedContactsFromFreight(freight: FreightResponse): void {
        const contacts = this.contacts();

        if (!contacts.length) {
            return;
        }

        const freightPhones = new Set(
            [freight.responsibleWhatsapp, ...freight.additionalContacts.map(contact => contact.whatsapp)]
                .map(value => PhoneUtils.toNationalDigits(value))
                .filter(Boolean),
        );

        const selectedIds = contacts
            .filter(contact => freightPhones.has(PhoneUtils.toNationalDigits(contact.whatsapp)))
            .map(contact => contact.id);

        this.selectedContactIds.set(new Set(selectedIds));
        this.cdr.markForCheck();
    }

    private toNullableNumber(value: unknown): number | null {
        if (value === null || value === undefined || value === '') {
            return null;
        }

        const parsedValue = typeof value === 'number'
            ? value
            : Number(String(value).replace(',', '.'));

        return Number.isFinite(parsedValue) ? parsedValue : null;
    }

    private normalizeLocationLabel(label: string): string | null {
        const separatorIndex = label.lastIndexOf(' - ');

        if (separatorIndex < 1) {
            return null;
        }

        const city = label.slice(0, separatorIndex).trim();
        const state = label.slice(separatorIndex + 3).trim().toUpperCase();

        if (!city || state.length !== 2) {
            return null;
        }

        return `${city} - ${state}`;
    }

    private searchLocations(field: FreightLocationField, query: string): Observable<CityOption[]> {
        this.setLocationLoading(field, true);

        return this.cityService.search(query).pipe(
            catchError(() => of([])),
        );
    }

    private setLocationLoading(field: FreightLocationField, isLoading: boolean): void {
        if (field === 'origin') {
            this.loadingOriginLocation.set(isLoading);
            this.cdr.markForCheck();
            return;
        }

        this.loadingDestinationLocation.set(isLoading);
        this.cdr.markForCheck();
    }

    private setLocationOptions(field: FreightLocationField, options: CityOption[]): void {
        if (field === 'origin') {
            this.originLocationOptions.set(options);
            this.cdr.markForCheck();
            return;
        }

        this.destinationLocationOptions.set(options);
        this.cdr.markForCheck();
    }

    private watchLocationSearch(field: FreightLocationField): void {
        const control =
            field === 'origin'
                ? this.form.controls.originLocation
                : this.form.controls.destinationLocation;

        control.valueChanges
            .pipe(
                debounceTime(LOCATION_SEARCH_DEBOUNCE_MS),
                distinctUntilChanged(),
                switchMap((query: string) => this.searchLocations(field, query)),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe((options: CityOption[]) => {
                this.setLocationOptions(field, options);
                this.setLocationLoading(field, false);
                this.cdr.markForCheck();
            });
    }
}

function isVehicleType(vehicleType: string | undefined): vehicleType is VehicleType {
    return !!vehicleType && vehicleType in VEHICLE_TYPE_LABELS;
}

function isBodyType(bodyType: string | undefined): bodyType is BodyType {
    return !!bodyType && bodyType in BODY_TYPE_LABELS;
}

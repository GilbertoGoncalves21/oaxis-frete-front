import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    computed,
    DestroyRef,
    inject,
    OnInit,
    signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../../../core/auth/auth.service';
import { EMPTY, SwalUtils } from '../../../../shared/utils';
import { ComplaintCardComponent } from '../../components/complaint-card/complaint-card.component';
import { ComplaintFormDialogComponent } from '../../components/complaint-form-dialog/complaint-form-dialog.component';
import { LoadingSkeletonComponent, PageHeaderComponent } from 'src/app/shared/components';
import {
    COMPLAINT_CATEGORY_ICONS,
    COMPLAINT_CATEGORY_LABELS,
    COMPLAINT_CATEGORY_OPTIONS,
    COMPLAINT_STATUS_LABELS,
    COMPLAINT_STATUS_OPTIONS,
    ComplaintCategory,
    ComplaintResponse,
    ComplaintStatus,
} from '../../models/complaint.model';
import { ComplaintService } from '../../services/complaint.service';

type StatusFilter = ComplaintStatus | 'ALL';
type CategoryFilter = ComplaintCategory | 'ALL';

@Component({
    selector: 'app-complaints-page',
    imports: [
        ComplaintCardComponent,
        MatButtonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatPaginatorModule,
        MatSelectModule,
        PageHeaderComponent,
        LoadingSkeletonComponent,
    ],
    templateUrl: './complaints-page.component.html',
    styleUrl: './complaints-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplaintsPageComponent implements OnInit {
    private readonly authService = inject(AuthService);
    private readonly changeDetectorRef = inject(ChangeDetectorRef);
    private readonly complaintService = inject(ComplaintService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly dialog = inject(MatDialog);

    private _complaints = signal<ComplaintResponse[]>([]);
    private _loading = signal(true);
    private _replyingId = signal<string | null>(null);
    private _totalElements = signal(0);
    private _pageSize = signal(20);
    private _pageIndex = signal(0);
    private _statusFilter = signal<StatusFilter>('ALL');
    private _categoryFilter = signal<CategoryFilter>('ALL');
    private _searchTerm = signal<string>(EMPTY);

    readonly isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');
    readonly statusLabels = COMPLAINT_STATUS_LABELS;
    readonly categoryLabels = COMPLAINT_CATEGORY_LABELS;
    readonly categoryIcons = COMPLAINT_CATEGORY_ICONS;
    readonly categoryOptions = COMPLAINT_CATEGORY_OPTIONS;
    readonly statusOptions = COMPLAINT_STATUS_OPTIONS;

    readonly filteredComplaints = computed<ComplaintResponse[]>(() => {
        const status = this._statusFilter();
        const category = this._categoryFilter();
        const search = this._searchTerm().toLowerCase().trim();

        return this._complaints().filter((complaint) => {
            if (status !== 'ALL' && complaint.status !== status) return false;
            if (category !== 'ALL' && complaint.category !== category) return false;
            if (search) {
                const haystack = `${complaint.subject} ${complaint.message}`.toLowerCase();
                if (!haystack.includes(search)) return false;
            }
            return true;
        });
    });

    readonly hasActiveFilters = computed<boolean>(
        () =>
            this._statusFilter() !== 'ALL' ||
            this._categoryFilter() !== 'ALL' ||
            this._searchTerm() !== EMPTY,
    );

    readonly openCount = computed<number>(
        () => this._complaints().filter((complaint) => complaint.status === 'OPEN').length,
    );

    readonly answeredCount = computed<number>(
        () => this._complaints().filter((complaint) => complaint.status === 'ANSWERED').length,
    );

    get complaints(): ComplaintResponse[] {
        return this._complaints();
    }

    get loading(): boolean {
        return this._loading();
    }

    get replyingId(): string | null {
        return this._replyingId();
    }

    get totalElements(): number {
        return this._totalElements();
    }

    get pageSize(): number {
        return this._pageSize();
    }

    get pageIndex(): number {
        return this._pageIndex();
    }

    get statusFilter(): StatusFilter {
        return this._statusFilter();
    }

    get categoryFilter(): CategoryFilter {
        return this._categoryFilter();
    }

    get searchTerm(): string {
        return this._searchTerm();
    }

    get pageTitle(): string {
        return 'Central de Suporte';
    }

    get pageSubtitle(): string {
        return this.isAdmin()
            ? 'Acompanhe e responda solicitações enviadas pela plataforma.'
            : 'Envie reclamações, sugestões, dúvidas ou reporte um bug. Respondemos em até 1 dia útil.';
    }

    ngOnInit(): void {
        this.load();
    }

    load(): void {
        this._loading.set(true);
        this.changeDetectorRef.markForCheck();
        SwalUtils.showLoading(true);

        const request = this.isAdmin()
            ? this.complaintService.listAdmin(this._pageIndex(), this._pageSize())
            : this.complaintService.listMine(this._pageIndex(), this._pageSize());

        request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (response) => {
                this._complaints.set(response.content);
                this._totalElements.set(response.totalElements);
                this._loading.set(false);
                SwalUtils.showLoading(false);
                this.changeDetectorRef.markForCheck();
            },
            error: () => {
                this._loading.set(false);
                SwalUtils.showErrorMessage('Erro ao carregar solicitações.');
                this.changeDetectorRef.markForCheck();
            },
        });
    }

    openCreateDialog(): void {
        const dialogRef = this.dialog.open(ComplaintFormDialogComponent, {
            width: '560px',
            maxWidth: '95vw',
            autoFocus: 'first-tabbable',
            disableClose: false,
        });

        dialogRef
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((created: ComplaintResponse | undefined) => {
                if (!created) return;
                this._pageIndex.set(0);
                this.load();
            });
    }

    onPage(event: PageEvent): void {
        this._pageIndex.set(event.pageIndex);
        this._pageSize.set(event.pageSize);
        this.changeDetectorRef.markForCheck();
        this.load();
    }

    setStatusFilter(value: StatusFilter): void {
        this._statusFilter.set(value);
        this.changeDetectorRef.markForCheck();
    }

    setCategoryFilter(value: CategoryFilter): void {
        this._categoryFilter.set(value);
        this.changeDetectorRef.markForCheck();
    }

    setSearchTerm(event: Event): void {
        this._searchTerm.set((event.target as HTMLInputElement).value);
        this.changeDetectorRef.markForCheck();
    }

    clearFilters(): void {
        this._statusFilter.set('ALL');
        this._categoryFilter.set('ALL');
        this._searchTerm.set(EMPTY);
        this.changeDetectorRef.markForCheck();
    }

    onReply(payload: { complaintId: string; response: string }): void {
        this._replyingId.set(payload.complaintId);
        this.changeDetectorRef.markForCheck();
        SwalUtils.showLoading(true);

        this.complaintService
            .reply(payload.complaintId, { response: payload.response })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    SwalUtils.showSuccessMessage('Resposta enviada!');
                    this._replyingId.set(null);
                    this.changeDetectorRef.markForCheck();
                    this.load();
                },
                error: (error) => {
                    SwalUtils.showErrorMessage(
                        error.error?.message ?? 'Erro ao responder solicitação.',
                    );
                    this._replyingId.set(null);
                    this.changeDetectorRef.markForCheck();
                },
            });
    }

    trackById(_: number, complaint: ComplaintResponse): string {
        return complaint.id;
    }
}

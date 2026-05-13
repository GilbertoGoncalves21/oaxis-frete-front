import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';

import { AuthService } from 'src/app/core/auth/auth.service';
import { UserSession } from 'src/app/core/auth/models/auth.model';
import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import { PageResponse } from '../../../freights/models/freight.model';
import {
    ComplaintReplyRequest,
    ComplaintResponse,
} from '../../models/complaint.model';
import { ComplaintService } from '../../services/complaint.service';
import { ComplaintsPageComponent } from './complaints-page.component';

const COMPLAINT_OPEN: ComplaintResponse = {
    id: 'complaint-1',
    category: 'COMPLAINT',
    requesterType: 'CARRIER',
    requesterId: 'carrier-1',
    requesterName: 'Oaxis',
    subject: 'Problema A',
    message: 'mensagem do problema A',
    status: 'OPEN',
};

const COMPLAINT_ANSWERED: ComplaintResponse = {
    ...COMPLAINT_OPEN,
    id: 'complaint-2',
    subject: 'Dúvida',
    message: 'mensagem da dúvida',
    category: 'QUESTION',
    status: 'ANSWERED',
};

function pageOf(items: ComplaintResponse[]): PageResponse<ComplaintResponse> {
    return {
        content: items,
        totalElements: items.length,
        totalPages: 1,
        size: items.length,
        number: 0,
    };
}

const ADMIN_USER: UserSession = {
    id: 'admin-1',
    name: 'Admin',
    role: 'ADMIN',
    accountType: 'COMPANY',
};

const CARRIER_USER: UserSession = {
    id: 'carrier-1',
    name: 'Carrier',
    role: 'CARRIER',
    accountType: 'COMPANY',
};

describe('ComplaintsPageComponent', () => {
    let currentUser: UserSession | null;
    let listMineCalls: number;
    let listAdminCalls: number;
    let replyCalls: { id: string; request: ComplaintReplyRequest }[];
    let nextListPage: PageResponse<ComplaintResponse>;
    let dialogAfterClosed: Observable<ComplaintResponse | undefined>;

    beforeEach(async () => {
        currentUser = CARRIER_USER;
        listMineCalls = 0;
        listAdminCalls = 0;
        replyCalls = [];
        nextListPage = pageOf([COMPLAINT_OPEN, COMPLAINT_ANSWERED]);
        dialogAfterClosed = of(undefined);

        const complaintService = {
            listMine: () => {
                listMineCalls += 1;
                return of(nextListPage);
            },
            listAdmin: () => {
                listAdminCalls += 1;
                return of(nextListPage);
            },
            reply: (id: string, request: ComplaintReplyRequest) => {
                replyCalls.push({ id, request });
                return of(COMPLAINT_ANSWERED);
            },
        } satisfies Pick<ComplaintService, 'listMine' | 'listAdmin' | 'reply'>;

        const authService = {
            currentUser: (): UserSession | null => currentUser,
        };

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [ComplaintsPageComponent],
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: ComplaintService, useValue: complaintService },
            ],
        })
            .overrideComponent(ComplaintsPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    function spyDialog(): ReturnType<typeof vi.spyOn> {
        return vi
            .spyOn(MatDialog.prototype, 'open')
            .mockReturnValue({ afterClosed: () => dialogAfterClosed } as unknown as MatDialogRef<unknown>);
    }

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should call listMine on init when user is not admin', () => {
        const fixture = TestBed.createComponent(ComplaintsPageComponent);
        fixture.detectChanges();

        expect(listMineCalls).toBe(1);
        expect(listAdminCalls).toBe(0);
        expect(fixture.componentInstance.complaints.length).toBe(2);
        expect(fixture.componentInstance.openCount()).toBe(1);
        expect(fixture.componentInstance.answeredCount()).toBe(1);
    });

    it('should call listAdmin on init when user is ADMIN', () => {
        currentUser = ADMIN_USER;
        const fixture = TestBed.createComponent(ComplaintsPageComponent);
        fixture.detectChanges();

        expect(listAdminCalls).toBe(1);
        expect(listMineCalls).toBe(0);
        expect(fixture.componentInstance.isAdmin()).toBe(true);
    });

    it('should filter complaints by status, category and search term', () => {
        const fixture = TestBed.createComponent(ComplaintsPageComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;

        component.setStatusFilter('OPEN');
        expect(component.filteredComplaints().map((c) => c.id)).toEqual(['complaint-1']);

        component.setStatusFilter('ALL');
        component.setCategoryFilter('QUESTION');
        expect(component.filteredComplaints().map((c) => c.id)).toEqual(['complaint-2']);

        component.setCategoryFilter('ALL');
        component.setSearchTerm({ target: { value: 'dúvida' } } as unknown as Event);
        expect(component.filteredComplaints().map((c) => c.id)).toEqual(['complaint-2']);

        component.clearFilters();
        expect(component.hasActiveFilters()).toBe(false);
        expect(component.filteredComplaints().length).toBe(2);
    });

    it('should reload the list when the create dialog returns a new complaint', () => {
        dialogAfterClosed = of({ ...COMPLAINT_OPEN, id: 'complaint-3' });
        const dialogOpenSpy = spyDialog();
        const fixture = TestBed.createComponent(ComplaintsPageComponent);
        fixture.detectChanges();

        const initialCalls = listMineCalls;
        fixture.componentInstance.openCreateDialog();

        expect(dialogOpenSpy).toHaveBeenCalledTimes(1);
        expect(listMineCalls).toBe(initialCalls + 1);
        expect(fixture.componentInstance.pageIndex).toBe(0);
    });

    it('should not reload when the create dialog is dismissed without creating', () => {
        dialogAfterClosed = of(undefined);
        const dialogOpenSpy = spyDialog();
        const fixture = TestBed.createComponent(ComplaintsPageComponent);
        fixture.detectChanges();

        const initialCalls = listMineCalls;
        fixture.componentInstance.openCreateDialog();

        expect(dialogOpenSpy).toHaveBeenCalledTimes(1);
        expect(listMineCalls).toBe(initialCalls);
    });

    it('should reply to a complaint and reload the list', () => {
        const fixture = TestBed.createComponent(ComplaintsPageComponent);
        fixture.detectChanges();

        const initialCalls = listMineCalls;
        fixture.componentInstance.onReply({ complaintId: 'complaint-1', response: 'ok' });

        expect(replyCalls).toEqual([
            { id: 'complaint-1', request: { response: 'ok' } },
        ]);
        expect(listMineCalls).toBe(initialCalls + 1);
        expect(fixture.componentInstance.replyingId).toBeNull();
    });

    it('should update pagination state and reload on page change', () => {
        const fixture = TestBed.createComponent(ComplaintsPageComponent);
        fixture.detectChanges();

        const initialCalls = listMineCalls;
        fixture.componentInstance.onPage({
            pageIndex: 1,
            pageSize: 50,
            length: 100,
        });

        expect(fixture.componentInstance.pageIndex).toBe(1);
        expect(fixture.componentInstance.pageSize).toBe(50);
        expect(listMineCalls).toBe(initialCalls + 1);
    });

    it('should track complaints by id', () => {
        const fixture = TestBed.createComponent(ComplaintsPageComponent);
        const component = fixture.componentInstance;

        expect(component.trackById(0, COMPLAINT_OPEN)).toBe('complaint-1');
    });
});

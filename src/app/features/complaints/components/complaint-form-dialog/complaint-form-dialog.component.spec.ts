import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable, of, throwError } from 'rxjs';

import { EMPTY, SwalUtils } from 'src/app/shared/utils';
import {
    ComplaintCreateRequest,
    ComplaintResponse,
} from '../../models/complaint.model';
import { ComplaintService } from '../../services/complaint.service';
import { ComplaintFormDialogComponent } from './complaint-form-dialog.component';

const CREATED: ComplaintResponse = {
    id: 'complaint-1',
    category: 'SUGGESTION',
    requesterType: 'CARRIER',
    requesterId: 'carrier-1',
    requesterName: 'Oaxis',
    subject: 'subject',
    message: 'message',
    status: 'OPEN',
};

describe('ComplaintFormDialogComponent', () => {
    let lastRequest: ComplaintCreateRequest | undefined;
    let close: ReturnType<typeof vi.fn>;
    let createImpl: (req: ComplaintCreateRequest) => Observable<ComplaintResponse>;

    beforeEach(async () => {
        lastRequest = undefined;
        close = vi.fn();
        createImpl = (req) => {
            lastRequest = req;
            return of(CREATED);
        };

        const complaintService = {
            create: (req: ComplaintCreateRequest) => createImpl(req),
        } satisfies Pick<ComplaintService, 'create'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);

        await TestBed.configureTestingModule({
            imports: [ComplaintFormDialogComponent],
            providers: [
                { provide: ComplaintService, useValue: complaintService },
                { provide: MatDialogRef, useValue: { close } },
            ],
        })
            .overrideComponent(ComplaintFormDialogComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should default to COMPLAINT category', () => {
        const fixture = TestBed.createComponent(ComplaintFormDialogComponent);
        expect(fixture.componentInstance.form.controls.category.value).toBe('COMPLAINT');
    });

    it('should not call the service when the form is invalid', () => {
        const fixture = TestBed.createComponent(ComplaintFormDialogComponent);
        const component = fixture.componentInstance;

        const createSpy = vi.spyOn(TestBed.inject(ComplaintService), 'create');
        component.submit();

        expect(createSpy).not.toHaveBeenCalled();
        expect(close).not.toHaveBeenCalled();
    });

    it('should submit the form and close the dialog with the created complaint', () => {
        const fixture = TestBed.createComponent(ComplaintFormDialogComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            category: 'SUGGESTION',
            subject: 'subject',
            message: 'message',
        });

        component.submit();

        expect(lastRequest).toEqual({
            category: 'SUGGESTION',
            subject: 'subject',
            message: 'message',
        });
        expect(close).toHaveBeenCalledWith(CREATED);
        expect(component.saving).toBe(false);
    });

    it('should keep the dialog open and surface the backend error message on failure', () => {
        createImpl = () =>
            throwError(() =>
                new HttpErrorResponse({
                    status: 500,
                    error: { message: 'boom' },
                }),
            );

        const fixture = TestBed.createComponent(ComplaintFormDialogComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            category: 'COMPLAINT',
            subject: 'subject',
            message: 'message',
        });

        component.submit();

        expect(close).not.toHaveBeenCalled();
        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('boom');
        expect(component.saving).toBe(false);
    });

    it('should close the dialog with no value when cancel is called', () => {
        const fixture = TestBed.createComponent(ComplaintFormDialogComponent);
        fixture.componentInstance.cancel();

        expect(close).toHaveBeenCalledWith();
    });
});

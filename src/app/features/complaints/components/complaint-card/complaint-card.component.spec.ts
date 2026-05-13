import { TestBed } from '@angular/core/testing';

import { EMPTY } from 'src/app/shared/utils';
import { ComplaintResponse } from '../../models/complaint.model';
import { ComplaintCardComponent } from './complaint-card.component';

const BASE_COMPLAINT: ComplaintResponse = {
    id: 'complaint-1',
    category: 'COMPLAINT',
    requesterType: 'CARRIER',
    requesterId: 'carrier-1',
    requesterName: 'Oaxis',
    subject: 'Subject',
    message: 'Message',
    status: 'OPEN',
};

describe('ComplaintCardComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ComplaintCardComponent],
        })
            .overrideComponent(ComplaintCardComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    function createWith(
        complaint: ComplaintResponse,
        opts: { isAdminView?: boolean; replying?: boolean } = {},
    ) {
        const fixture = TestBed.createComponent(ComplaintCardComponent);
        fixture.componentRef.setInput('complaint', complaint);
        if (opts.isAdminView !== undefined) {
            fixture.componentRef.setInput('isAdminView', opts.isAdminView);
        }
        if (opts.replying !== undefined) {
            fixture.componentRef.setInput('replying', opts.replying);
        }
        fixture.detectChanges();
        return fixture;
    }

    it('should build class strings based on category and status', () => {
        const fixture = createWith({ ...BASE_COMPLAINT, category: 'BUG_REPORT', status: 'ANSWERED' });
        const component = fixture.componentInstance;

        expect(component.cardClass).toBe('complaint-card category-bug_report status-answered');
        expect(component.statusBadgeClass).toBe('badge-answered');
        expect(component.categoryBadgeClass).toBe('category-badge category-badge-bug_report');
        expect(component.categoryKey).toBe('BUG_REPORT');
    });

    it('should expose human-readable labels for status and category', () => {
        const fixture = createWith(BASE_COMPLAINT);
        const component = fixture.componentInstance;

        expect(component.statusFromCategory('SUGGESTION')).toBe('Sugestão');
        expect(component.statusLabel('OPEN')).toBe('Aberta');
        expect(component.statusLabel('ANSWERED')).toBe('Respondida');
    });

    it('canReply should be true only for admin view on OPEN complaints', () => {
        const open = createWith(BASE_COMPLAINT, { isAdminView: true });
        expect(open.componentInstance.canReply()).toBe(true);

        const answered = createWith(
            { ...BASE_COMPLAINT, status: 'ANSWERED' },
            { isAdminView: true },
        );
        expect(answered.componentInstance.canReply()).toBe(false);

        const userView = createWith(BASE_COMPLAINT, { isAdminView: false });
        expect(userView.componentInstance.canReply()).toBe(false);
    });

    it('should not emit reply when the draft is empty or whitespace', () => {
        const fixture = createWith(BASE_COMPLAINT, { isAdminView: true });
        const component = fixture.componentInstance;
        const emitSpy = vi.spyOn(component.reply, 'emit');

        component.handleReplyInput({
            target: { value: '   ' } as unknown as HTMLTextAreaElement,
        } as unknown as Event);
        component.sendReply();

        expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit reply with trimmed response when sendReply is invoked', () => {
        const fixture = createWith(BASE_COMPLAINT, { isAdminView: true });
        const component = fixture.componentInstance;
        const emitSpy = vi.spyOn(component.reply, 'emit');

        component.handleReplyInput({
            target: { value: '  obrigado!  ' } as unknown as HTMLTextAreaElement,
        } as unknown as Event);
        component.sendReply();

        expect(emitSpy).toHaveBeenCalledWith({
            complaintId: 'complaint-1',
            response: 'obrigado!',
        });
    });
});

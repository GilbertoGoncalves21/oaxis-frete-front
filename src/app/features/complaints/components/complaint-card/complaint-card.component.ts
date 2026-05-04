import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { TimeAgoPipe } from '../../../../shared/pipes';
import {
    COMPLAINT_CATEGORY_ICONS,
    COMPLAINT_CATEGORY_LABELS,
    COMPLAINT_REQUESTER_TYPE_LABELS,
    COMPLAINT_STATUS_LABELS,
    ComplaintCategory,
    ComplaintResponse,
    ComplaintStatus,
} from '../../models/complaint.model';

interface ReplyEvent {
    complaintId: string;
    response: string;
}

@Component({
    selector: 'app-complaint-card',
    imports: [
        DatePipe,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        TimeAgoPipe,
    ],
    templateUrl: './complaint-card.component.html',
    styleUrl: './complaint-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplaintCardComponent {
    readonly complaint = input.required<ComplaintResponse>();
    readonly isAdminView = input<boolean>(false);
    readonly replying = input<boolean>(false);

    readonly reply = output<ReplyEvent>();

    readonly categoryLabels = COMPLAINT_CATEGORY_LABELS;
    readonly categoryIcons = COMPLAINT_CATEGORY_ICONS;
    readonly requesterTypeLabels = COMPLAINT_REQUESTER_TYPE_LABELS;
    readonly statusLabels = COMPLAINT_STATUS_LABELS;

    private replyDraft = '';

    get cardClass(): string {
        const category = (this.complaint().category ?? 'COMPLAINT').toLowerCase();
        const status = (this.complaint().status ?? 'OPEN').toLowerCase();
        return `complaint-card category-${category} status-${status}`;
    }

    get statusBadgeClass(): string {
        return this.complaint().status === 'OPEN' ? 'badge-open' : 'badge-answered';
    }

    get categoryBadgeClass(): string {
        const category = (this.complaint().category ?? 'COMPLAINT').toLowerCase();
        return `category-badge category-badge-${category}`;
    }

    get categoryKey(): ComplaintCategory {
        return this.complaint().category ?? 'COMPLAINT';
    }

    canReply(): boolean {
        return this.isAdminView() && this.complaint().status === 'OPEN';
    }

    handleReplyInput(event: Event): void {
        this.replyDraft = (event.target as HTMLTextAreaElement).value;
    }

    sendReply(): void {
        if (!this.replyDraft.trim()) {
            return;
        }
        this.reply.emit({
            complaintId: this.complaint().id,
            response: this.replyDraft.trim(),
        });
    }

    statusFromCategory(category: ComplaintCategory): string {
        return this.categoryLabels[category];
    }

    statusLabel(status: ComplaintStatus): string {
        return this.statusLabels[status];
    }
}

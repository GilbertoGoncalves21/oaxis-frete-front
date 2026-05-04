export type ComplaintRequesterType = 'CARRIER' | 'DRIVER';
export type ComplaintStatus = 'OPEN' | 'ANSWERED';
export type ComplaintCategory = 'COMPLAINT' | 'SUGGESTION' | 'QUESTION' | 'BUG_REPORT';

export interface ComplaintCreateRequest {
    category: ComplaintCategory;
    subject: string;
    message: string;
}

export interface ComplaintReplyRequest {
    response: string;
}

export interface ComplaintResponse {
    id: string;
    category: ComplaintCategory;
    requesterType: ComplaintRequesterType;
    requesterId: string;
    requesterName: string;
    requesterDocument?: string;
    requesterEmail?: string;
    subject: string;
    message: string;
    status: ComplaintStatus;
    adminResponse?: string;
    answeredAt?: string;
    answeredByName?: string;
    createdAt?: string;
    updatedAt?: string;
}

export const COMPLAINT_STATUS_LABELS: Record<ComplaintStatus, string> = {
    OPEN: 'Aberta',
    ANSWERED: 'Respondida',
};

export const COMPLAINT_REQUESTER_TYPE_LABELS: Record<ComplaintRequesterType, string> = {
    CARRIER: 'Transportadora',
    DRIVER: 'Motorista',
};

export const COMPLAINT_CATEGORY_LABELS: Record<ComplaintCategory, string> = {
    COMPLAINT: 'Reclamação',
    SUGGESTION: 'Sugestão',
    QUESTION: 'Dúvida',
    BUG_REPORT: 'Bug',
};

export const COMPLAINT_CATEGORY_ICONS: Record<ComplaintCategory, string> = {
    COMPLAINT: 'report_problem',
    SUGGESTION: 'lightbulb',
    QUESTION: 'help_outline',
    BUG_REPORT: 'bug_report',
};

export const COMPLAINT_CATEGORY_OPTIONS: ComplaintCategory[] = [
    'COMPLAINT',
    'SUGGESTION',
    'QUESTION',
    'BUG_REPORT',
];

export const COMPLAINT_STATUS_OPTIONS: ComplaintStatus[] = ['OPEN', 'ANSWERED'];

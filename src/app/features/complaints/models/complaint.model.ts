export type ComplaintRequesterType = 'CARRIER' | 'DRIVER';
export type ComplaintStatus = 'OPEN' | 'ANSWERED';

export interface ComplaintCreateRequest {
  subject: string;
  message: string;
}

export interface ComplaintReplyRequest {
  response: string;
}

export interface ComplaintResponse {
  id: string;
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

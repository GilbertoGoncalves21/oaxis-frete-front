export interface DriverResponse {
  id: string;
  cpf: string;
  fullName: string;
  email: string;
  whatsapp?: string;
  status: DriverStatus;
  createdAt?: string;
}

export interface DriverUpdateRequest {
  fullName: string;
  email: string;
  whatsapp?: string;
}

export type DriverStatus = 'PENDING' | 'APPROVED' | 'VERIFIED' | 'BLOCKED' | 'REJECTED' | 'SUSPENDED' | 'CANCELLED';

export const DRIVER_STATUS_LABELS: Record<DriverStatus, string> = {
  PENDING: 'Pendente',
  APPROVED: 'Aprovado',
  VERIFIED: 'Verificado',
  BLOCKED: 'Bloqueado',
  REJECTED: 'Rejeitado',
  SUSPENDED: 'Suspenso',
  CANCELLED: 'Cancelado',
};

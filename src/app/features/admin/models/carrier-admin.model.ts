export interface CarrierResponse {
  id: string;
  cnpj: string;
  legalName: string;
  tradeName?: string;
  email: string;
  whatsapp?: string;
  isAdmin: boolean;
  status: CarrierStatus;
  planId?: string;
  planName?: string;
  createdAt?: string;
}

export interface CarrierUpdateRequest {
  legalName: string;
  tradeName?: string;
  email: string;
  whatsapp?: string;
}

export type CarrierStatus = 'ACTIVE' | 'INACTIVE' | 'AWAITING_CONFIRMATION' | 'SUSPENDED';

export const CARRIER_STATUS_LABELS: Record<CarrierStatus, string> = {
  ACTIVE: 'Ativo',
  INACTIVE: 'Inativo',
  AWAITING_CONFIRMATION: 'Aguardando Confirmação',
  SUSPENDED: 'Suspenso',
};

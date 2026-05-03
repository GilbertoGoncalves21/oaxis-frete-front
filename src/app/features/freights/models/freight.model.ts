export interface FreightSummaryResponse {
  id: string;
  code: string;
  carrierId: string;
  originLocation: string;
  destinationLocation: string;
  pickupDate: string;
  deliveryDate: string;
  cargoType?: string;
  requiredVehicleType?: string;
  freightValue?: number;
  negotiable: boolean;
  status: FreightStatus;
  carrierName: string;
  responsibleWhatsapp?: string;
  publishedAt?: string;
  completedAt?: string;
  currentDriverAssigned: boolean;
}

export interface FreightAdditionalContactRequest {
  name: string;
  whatsapp: string;
  email?: string;
  jobTitle?: string;
}

export interface FreightAdditionalContactResponse {
  id: string;
  name: string;
  whatsapp: string;
  email?: string;
  jobTitle?: string;
}

export interface FreightRequest {
  originLocation: string;
  pickupAddress?: string;
  destinationLocation: string;
  deliveryAddress?: string;
  pickupDate?: string;
  pickupTime?: string;
  deliveryDate?: string;
  deliveryTime?: string;
  cargoType?: string;
  cargoDescription?: string;
  weightKg?: number;
  volumeM3?: number;
  merchandiseValue?: number;
  cargoNotes?: string;
  requiredVehicleType?: VehicleType;
  requiredBodyType?: BodyType;
  requiresTracker: boolean;
  requiresVerifiedDriver: boolean;
  driverNotes?: string;
  freightValue?: number;
  negotiable: boolean;
  advance?: number;
  balance?: number;
  tollIncluded: boolean;
  paymentMethod?: string;
  responsibleName?: string;
  responsibleWhatsapp?: string;
  responsibleEmail?: string;
  responsibleJobTitle?: string;
  additionalContacts: FreightAdditionalContactRequest[];
}

export interface FreightResponse {
  id: string;
  code: string;
  carrierId: string;
  carrierName: string;
  originLocation: string;
  pickupAddress?: string;
  destinationLocation: string;
  deliveryAddress?: string;
  pickupDate?: string;
  pickupTime?: string;
  deliveryDate?: string;
  deliveryTime?: string;
  cargoType?: string;
  cargoDescription?: string;
  weightKg?: number;
  volumeM3?: number;
  merchandiseValue?: number;
  cargoNotes?: string;
  requiredVehicleType?: string;
  requiredBodyType?: string;
  requiresTracker: boolean;
  requiresVerifiedDriver: boolean;
  driverNotes?: string;
  freightValue?: number;
  negotiable: boolean;
  advance?: number;
  balance?: number;
  tollIncluded: boolean;
  paymentMethod?: string;
  responsibleName?: string;
  responsibleWhatsapp?: string;
  responsibleEmail?: string;
  responsibleJobTitle?: string;
  status: FreightStatus;
  publishedAt?: string;
  completedAt?: string;
  currentDriverAssigned: boolean;
  additionalContacts: FreightAdditionalContactResponse[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface SpringPageResponse<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  size?: number;
  number?: number;
  page?: {
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
  };
}

export function normalizePageResponse<T>(response: SpringPageResponse<T>): PageResponse<T> {
  return {
    content: response.content ?? [],
    totalElements: response.totalElements ?? response.page?.totalElements ?? 0,
    totalPages: response.totalPages ?? response.page?.totalPages ?? 0,
    size: response.size ?? response.page?.size ?? response.content?.length ?? 0,
    number: response.number ?? response.page?.number ?? 0,
  };
}

export type FreightStatus = 'DRAFT' | 'PUBLISHED' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type VehicleType =
  | 'MECHANICAL_HORSE'
  | 'TRUCK'
  | 'MEDIUM_TRUCK'
  | 'LIGHT_TRUCK'
  | 'TRAILER'
  | 'DOUBLE_TRAILER'
  | 'TRIPLE_TRAILER'
  | 'MINIVAN'
  | 'VAN';

export type BodyType =
  | 'BOX'
  | 'SIDE_CURTAIN'
  | 'LOW_RAIL'
  | 'BULK'
  | 'FLATBED'
  | 'TANK'
  | 'REFRIGERATED'
  | 'DRY_CARGO'
  | 'CONTAINER';

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  MECHANICAL_HORSE: 'Cavalo Mecânico',
  TRUCK: 'Caminhão',
  MEDIUM_TRUCK: 'Caminhão Médio',
  LIGHT_TRUCK: 'Caminhão Leve',
  TRAILER: 'Carreta',
  DOUBLE_TRAILER: 'Bitrem',
  TRIPLE_TRAILER: 'Tritrem',
  MINIVAN: 'Van Pequena',
  VAN: 'Van',
};

export const BODY_TYPE_LABELS: Record<BodyType, string> = {
  BOX: 'Baú',
  SIDE_CURTAIN: 'Sider',
  LOW_RAIL: 'Graneleiro',
  BULK: 'Granel',
  FLATBED: 'Prancha',
  TANK: 'Tanque',
  REFRIGERATED: 'Refrigerado',
  DRY_CARGO: 'Carga Seca',
  CONTAINER: 'Container',
};

export const FREIGHT_STATUS_LABELS: Record<FreightStatus, string> = {
  DRAFT: 'Rascunho',
  PUBLISHED: 'Pendente',
  ACCEPTED: 'Atribuída',
  IN_PROGRESS: 'Em Andamento',
  COMPLETED: 'Finalizada',
  CANCELLED: 'Cancelado',
};

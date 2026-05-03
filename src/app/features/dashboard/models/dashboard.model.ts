import { FreightSummaryResponse } from '../../freights/models/freight.model';
import { CarrierResponse } from '../../admin/models/carrier-admin.model';
import { DriverResponse } from '../../admin/models/driver-admin.model';

export interface CarrierDashboardResponse {
  myFreights: number;
  myActiveFreights: number;
  myCompletedFreights: number;
  totalPlatformFreights: number;
  recentFreights: FreightSummaryResponse[];
}

export interface DriverDashboardResponse {
  availableFreights: number;
  myAssignedFreights: number;
  recentFreights: FreightSummaryResponse[];
}

export interface AdminDashboardResponse {
  totalCarriers: number;
  totalDrivers: number;
  totalFreights: number;
  activeFreights: number;
  completedFreights: number;
  recentCarriers: CarrierResponse[];
  recentDrivers: DriverResponse[];
  recentFreights: FreightSummaryResponse[];
}

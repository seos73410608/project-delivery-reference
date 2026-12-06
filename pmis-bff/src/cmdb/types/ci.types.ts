export type CiStatus =
  | "PLANNED"
  | "ACTIVE"
  | "INACTIVE"
  | "MAINTENANCE"
  | "RETIRED"
  | "DISPOSED";

export interface ConfigurationItemResponse {
  id: number;
  ciCode: string;
  ciName: string;
  ciTypeId: number;
  ciTypeCode: string;
  ciTypeName: string;
  status: CiStatus;
  environment: string | null;
  managerId: number | null;
  managerName: string | null;
  location: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConfigurationItemRequest {
  ciName: string;
  ciTypeId: number;
  environment?: string;
  managerId?: number;
  location?: string;
  description?: string;
}

export interface UpdateConfigurationItemRequest {
  ciName: string;
  ciTypeId: number;
  environment?: string;
  managerId?: number;
  location?: string;
  description?: string;
}

export interface ChangeConfigurationItemStatusRequest {
  status: CiStatus;
}
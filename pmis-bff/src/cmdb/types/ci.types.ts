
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
  version: number;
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
  version: number;
}

export interface ChangeConfigurationItemStatusRequest {
  status: CiStatus;
  version: number;
}

export type CiSortField =
  | "ciName"
  | "ciCode"
  | "status"
  | "environment"
  | "location";

export type SortDirection = "ASC" | "DESC";

export interface SearchConfigurationItemsRequest {
  keyword?: string;
  ciTypeId?: number;
  status?: CiStatus;
  environment?: string;
  managerId?: number;
  location?: string;
  page?: number;
  size?: number;
  sortBy?: CiSortField;
  direction?: SortDirection;
}

export interface ConfigurationItemPageResponse {
  content: ConfigurationItemResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

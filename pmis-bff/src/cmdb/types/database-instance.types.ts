
export type DatabaseInstanceEnvironment =
  | "DEV"
  | "TEST"
  | "STAGING"
  | "PROD";

export type DatabaseInstanceStatus =
  | "PLANNED"
  | "ACTIVE"
  | "INACTIVE"
  | "RETIRED";

export type DatabaseInstanceImportance =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "LOW";

export type DatabaseInstanceSortField =
  | "id"
  | "instanceName"
  | "dbmsProduct"
  | "dbmsVersion"
  | "environment"
  | "importance"
  | "status"
  | "createdAt"
  | "updatedAt";

export type DatabaseInstanceSortDirection = "ASC" | "DESC";

export type DatabaseInstanceCiStatus =
  | "PLANNED"
  | "ACTIVE"
  | "INACTIVE"
  | "MAINTENANCE"
  | "RETIRED"
  | "DISPOSED";

export interface SearchDatabaseInstancesRequest {
  keyword?: string;
  environment?: DatabaseInstanceEnvironment;
  status?: DatabaseInstanceStatus;
  sortBy?: DatabaseInstanceSortField;
  direction?: DatabaseInstanceSortDirection;
  page?: number;
  size?: number;
}

export interface DatabaseInstanceResponse {
  id: number;
  instanceName: string;
  dbmsProduct: string;
  dbmsVersion: string;
  environment: DatabaseInstanceEnvironment;
  importance: DatabaseInstanceImportance;
  status: DatabaseInstanceStatus;
  description: string | null;
  ciId: number | null;
  ciCode: string | null;
  ciName: string | null;
  ciTypeId: number | null;
  ciTypeCode: string | null;
  ciTypeName: string | null;
  ciStatus: DatabaseInstanceCiStatus | null;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseInstancePageResponse {
  content: DatabaseInstanceResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

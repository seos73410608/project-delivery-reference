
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

/**
 * DatabaseInstance 등록 요청
 *
 * CI 연결 방식:
 * 1. CI 미연결: ciId, ciName, ciTypeId 생략
 * 2. 기존 CI 연결: ciId 전달
 * 3. 신규 CI 생성: ciName, ciTypeId 함께 전달
 */
export interface CreateDatabaseInstanceRequest {
  instanceName: string;
  dbmsProduct: string;
  dbmsVersion?: string;
  environment: DatabaseInstanceEnvironment;
  importance: DatabaseInstanceImportance;
  status: DatabaseInstanceStatus;
  description?: string;

  ciId?: number;
  ciName?: string;
  ciTypeId?: number;
  managerId?: number;
  location?: string;
  ciDescription?: string;
}

/**
 * DatabaseInstance 수정 요청
 *
 * PUT 방식으로 전체 수정 대상 필드를 전달한다.
 * CI 연결 정보는 수정 대상에 포함하지 않는다.
 */
export interface UpdateDatabaseInstanceRequest {
  instanceName: string;
  dbmsProduct: string;
  dbmsVersion?: string;
  environment: DatabaseInstanceEnvironment;
  importance: DatabaseInstanceImportance;
  status: DatabaseInstanceStatus;
  description?: string;
}

/**
 * DatabaseInstance 상태 변경 요청
 */
export interface ChangeDatabaseInstanceStatusRequest {
  status: DatabaseInstanceStatus;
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

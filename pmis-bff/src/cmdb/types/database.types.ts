export type DatabaseImportance =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "LOW";

export type DatabaseStatus =
  | "PLANNED"
  | "ACTIVE"
  | "INACTIVE"
  | "RETIRED";

/**
 * Database 등록 요청
 */
export interface CreateDatabaseRequest {
  databaseName: string;
  purpose?: string;
  importance: DatabaseImportance;
  status: DatabaseStatus;
  description?: string;
}

/**
 * Database 수정 요청
 */
export interface UpdateDatabaseRequest {
  databaseName: string;
  purpose?: string;
  importance: DatabaseImportance;
  status: DatabaseStatus;
  description?: string;
}

/**
 * Database 상태 변경 요청
 */
export interface ChangeDatabaseStatusRequest {
  status: DatabaseStatus;
}

/**
 * Database 검색 조건
 */
export interface SearchDatabasesQuery {
  databaseInstanceId?: number;
  importance?: DatabaseImportance;
  status?: DatabaseStatus;
  keyword?: string;
}

/**
 * Database 응답
 */
export interface DatabaseResponse {
  id: number;
  databaseInstanceId: number;
  instanceName: string;
  databaseName: string;
  purpose: string | null;
  importance: DatabaseImportance;
  status: DatabaseStatus;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}
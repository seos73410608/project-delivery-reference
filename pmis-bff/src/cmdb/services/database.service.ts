import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  ChangeDatabaseStatusRequest,
  CreateDatabaseRequest,
  DatabaseResponse,
  SearchDatabasesQuery,
  UpdateDatabaseRequest,
} from "../types/database.types.js";

export class DatabaseService {
  /**
   * Database 등록
   */
  async createDatabase(
    accessToken: string,
    instanceId: number,
    request: CreateDatabaseRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseResponse | null> {
    return backendApiClient.request<DatabaseResponse>({
      method: "POST",
      path: `/api/database-instances/${instanceId}/databases`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  /**
   * Database 검색
   */
  async searchDatabases(
    accessToken: string,
    query: SearchDatabasesQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseResponse[] | null> {
    return backendApiClient.request<DatabaseResponse[]>({
      method: "GET",
      path: "/api/databases",
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  /**
   * Database 단건 조회
   */
  async findDatabaseById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseResponse | null> {
    return backendApiClient.request<DatabaseResponse>({
      method: "GET",
      path: `/api/databases/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  /**
   * Database Instance별 Database 목록 조회
   */
  async findDatabasesByInstanceId(
    accessToken: string,
    instanceId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseResponse[] | null> {
    return backendApiClient.request<DatabaseResponse[]>({
      method: "GET",
      path: `/api/database-instances/${instanceId}/databases`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  /**
   * Database 수정
   */
  async updateDatabase(
    accessToken: string,
    id: number,
    request: UpdateDatabaseRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseResponse | null> {
    return backendApiClient.request<DatabaseResponse>({
      method: "PUT",
      path: `/api/databases/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  /**
   * Database 상태 변경
   */
  async changeDatabaseStatus(
    accessToken: string,
    id: number,
    request: ChangeDatabaseStatusRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseResponse | null> {
    return backendApiClient.request<DatabaseResponse>({
      method: "PATCH",
      path: `/api/databases/${id}/status`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const databaseService = new DatabaseService();
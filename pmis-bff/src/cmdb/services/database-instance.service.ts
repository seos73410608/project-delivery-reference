
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  ChangeDatabaseInstanceStatusRequest,
  CreateDatabaseInstanceRequest,
  DatabaseInstancePageResponse,
  DatabaseInstanceResponse,
  SearchDatabaseInstancesRequest,
  UpdateDatabaseInstanceRequest,
} from "../types/database-instance.types.js";

export class DatabaseInstanceService {
  /**
   * 데이터베이스 인스턴스 검색 및 페이지 조회
   */
  async getDatabaseInstances(
    accessToken: string,
    query: SearchDatabaseInstancesRequest = {},
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseInstancePageResponse | null> {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        params.set(key, String(value));
      }
    }

    const queryString = params.toString();
    const path = queryString
      ? `/api/database-instances?${queryString}`
      : "/api/database-instances";

    return backendApiClient.request<DatabaseInstancePageResponse>({
      method: "GET",
      path,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  /**
   * 데이터베이스 인스턴스 등록
   */
  async createDatabaseInstance(
    accessToken: string,
    request: CreateDatabaseInstanceRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseInstanceResponse | null> {
    return backendApiClient.request<DatabaseInstanceResponse>({
      method: "POST",
      path: "/api/database-instances",
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  /**
   * 데이터베이스 인스턴스 정보 수정
   */
  async updateDatabaseInstance(
    accessToken: string,
    id: number,
    request: UpdateDatabaseInstanceRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseInstanceResponse | null> {
    return backendApiClient.request<DatabaseInstanceResponse>({
      method: "PUT",
      path: `/api/database-instances/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  /**
   * 데이터베이스 인스턴스 상태 변경
   */
  async changeDatabaseInstanceStatus(
    accessToken: string,
    id: number,
    request: ChangeDatabaseInstanceStatusRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseInstanceResponse | null> {
    return backendApiClient.request<DatabaseInstanceResponse>({
      method: "PATCH",
      path: `/api/database-instances/${id}/status`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const databaseInstanceService = new DatabaseInstanceService();

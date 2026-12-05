
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  RiskCreateRequest,
  RiskPageResponse,
  RiskResponse,
  RiskSearchQuery,
  RiskStatusUpdateRequest,
  RiskUpdateRequest,
} from "../types/risk.types.js";

export class RiskService {
  async getById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<RiskResponse | null> {
    return backendApiClient.request<RiskResponse>({
      method: "GET",
      path: `/api/risks/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByProjectId(
    accessToken: string,
    projectId: number,
    query: RiskSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<RiskPageResponse | null> {
    return backendApiClient.request<RiskPageResponse>({
      method: "GET",
      path: `/api/projects/${projectId}/risks`,
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async search(
    accessToken: string,
    query: RiskSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<RiskPageResponse | null> {
    return backendApiClient.request<RiskPageResponse>({
      method: "GET",
      path: "/api/risks",
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async create(
    accessToken: string,
    projectId: number,
    request: RiskCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<RiskResponse | null> {
    return backendApiClient.request<RiskResponse>({
      method: "POST",
      path: `/api/projects/${projectId}/risks`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async update(
    accessToken: string,
    id: number,
    request: RiskUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<RiskResponse | null> {
    return backendApiClient.request<RiskResponse>({
      method: "PUT",
      path: `/api/risks/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async changeStatus(
    accessToken: string,
    id: number,
    request: RiskStatusUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<RiskResponse | null> {
    return backendApiClient.request<RiskResponse>({
      method: "PATCH",
      path: `/api/risks/${id}/status`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async delete(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<void> {
    await backendApiClient.request<unknown>({
      method: "DELETE",
      path: `/api/risks/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const riskService = new RiskService();

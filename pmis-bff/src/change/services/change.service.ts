
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  ChangeApprovalRequest,
  ChangeCreateRequest,
  ChangePageResponse,
  ChangeResponse,
  ChangeSearchQuery,
  ChangeStatusUpdateRequest,
  ChangeUpdateRequest,
} from "../types/change.types.js";

export class ChangeService {
  async getById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<ChangeResponse | null> {
    return backendApiClient.request<ChangeResponse>({
      method: "GET",
      path: `/api/changes/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByProjectId(
    accessToken: string,
    projectId: number,
    query: ChangeSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<ChangePageResponse | null> {
    return backendApiClient.request<ChangePageResponse>({
      method: "GET",
      path: `/api/projects/${projectId}/changes`,
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async search(
    accessToken: string,
    query: ChangeSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<ChangePageResponse | null> {
    return backendApiClient.request<ChangePageResponse>({
      method: "GET",
      path: "/api/changes",
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async create(
    accessToken: string,
    projectId: number,
    request: ChangeCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ChangeResponse | null> {
    return backendApiClient.request<ChangeResponse>({
      method: "POST",
      path: `/api/projects/${projectId}/changes`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async update(
    accessToken: string,
    id: number,
    request: ChangeUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ChangeResponse | null> {
    return backendApiClient.request<ChangeResponse>({
      method: "PUT",
      path: `/api/changes/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async changeStatus(
    accessToken: string,
    id: number,
    request: ChangeStatusUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ChangeResponse | null> {
    return backendApiClient.request<ChangeResponse>({
      method: "PATCH",
      path: `/api/changes/${id}/status`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateApproval(
    accessToken: string,
    id: number,
    request: ChangeApprovalRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ChangeResponse | null> {
    return backendApiClient.request<ChangeResponse>({
      method: "PATCH",
      path: `/api/changes/${id}/approval`,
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
      path: `/api/changes/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const changeService = new ChangeService();

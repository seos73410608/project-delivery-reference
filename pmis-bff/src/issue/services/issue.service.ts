import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  IssueCreateRequest,
  IssuePageResponse,
  IssueResponse,
  IssueSearchQuery,
  IssueStatusUpdateRequest,
  IssueUpdateRequest,
} from "../types/issue.types.js";

export class IssueService {
  async getById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<IssueResponse | null> {
    return backendApiClient.request<IssueResponse>({
      method: "GET",
      path: `/api/issues/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByProjectId(
    accessToken: string,
    projectId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<IssueResponse[] | null> {
    return backendApiClient.request<IssueResponse[]>({
      method: "GET",
      path: `/api/projects/${projectId}/issues`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async search(
    accessToken: string,
    query: IssueSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<IssuePageResponse | null> {
    return backendApiClient.request<IssuePageResponse>({
      method: "GET",
      path: "/api/issues",
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async create(
    accessToken: string,
    projectId: number,
    request: IssueCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<IssueResponse | null> {
    return backendApiClient.request<IssueResponse>({
      method: "POST",
      path: `/api/projects/${projectId}/issues`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async update(
    accessToken: string,
    id: number,
    request: IssueUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<IssueResponse | null> {
    return backendApiClient.request<IssueResponse>({
      method: "PUT",
      path: `/api/issues/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async changeStatus(
    accessToken: string,
    id: number,
    request: IssueStatusUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<IssueResponse | null> {
    return backendApiClient.request<IssueResponse>({
      method: "PATCH",
      path: `/api/issues/${id}/status`,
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
      path: `/api/issues/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const issueService = new IssueService();
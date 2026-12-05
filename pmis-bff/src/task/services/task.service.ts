
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  TaskCreateRequest,
  TaskPageResponse,
  TaskPeriodSearchQuery,
  TaskResponse,
  TaskSearchQuery,
  TaskStatusChangeRequest,
  TaskUpdateRequest,
} from "../types/task.types.js";

export class TaskService {
  async getById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse | null> {
    return backendApiClient.request<TaskResponse>({
      method: "GET",
      path: `/api/tasks/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByProjectId(
    accessToken: string,
    projectId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse[] | null> {
    return backendApiClient.request<TaskResponse[]>({
      method: "GET",
      path: `/api/projects/${projectId}/tasks`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByWbsId(
    accessToken: string,
    wbsId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse[] | null> {
    return backendApiClient.request<TaskResponse[]>({
      method: "GET",
      path: `/api/wbs/${wbsId}/tasks`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByScheduleId(
    accessToken: string,
    scheduleId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse[] | null> {
    return backendApiClient.request<TaskResponse[]>({
      method: "GET",
      path: `/api/schedules/${scheduleId}/tasks`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByAssigneeId(
    accessToken: string,
    assigneeId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse[] | null> {
    return backendApiClient.request<TaskResponse[]>({
      method: "GET",
      path: `/api/users/${assigneeId}/tasks`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async search(
    accessToken: string,
    query: TaskSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskPageResponse | null> {
    return backendApiClient.request<TaskPageResponse>({
      method: "GET",
      path: "/api/tasks",
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async searchByPeriod(
    accessToken: string,
    query: TaskPeriodSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse[] | null> {
    return backendApiClient.request<TaskResponse[]>({
      method: "GET",
      path: "/api/tasks/period",
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async create(
    accessToken: string,
    projectId: number,
    request: TaskCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse | null> {
    return backendApiClient.request<TaskResponse>({
      method: "POST",
      path: `/api/projects/${projectId}/tasks`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async update(
    accessToken: string,
    id: number,
    request: TaskUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse | null> {
    return backendApiClient.request<TaskResponse>({
      method: "PUT",
      path: `/api/tasks/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async changeStatus(
    accessToken: string,
    id: number,
    request: TaskStatusChangeRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<TaskResponse | null> {
    return backendApiClient.request<TaskResponse>({
      method: "PATCH",
      path: `/api/tasks/${id}/status`,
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
      path: `/api/tasks/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const taskService = new TaskService();

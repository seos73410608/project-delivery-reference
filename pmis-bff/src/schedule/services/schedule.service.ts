
import { backendApiClient } from '../../common/backend/backend-api.client.js';
import type { BackendApiAuthContext } from '../../common/backend/backend-api.types.js';

import type {
  ScheduleCalendarQuery,
  ScheduleCalendarResponse,
  ScheduleCreateRequest,
  SchedulePeriodSearchQuery,
  ScheduleResponse,
  ScheduleSearchQuery,
  ScheduleUpdateRequest,
  ScheduleStatus,
} from '../types/schedule.types.js';

export class ScheduleService {
  async getById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<ScheduleResponse | null> {
    return backendApiClient.request<ScheduleResponse>({
      method: 'GET',
      path: `/api/schedules/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByProjectId(
    accessToken: string,
    projectId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<ScheduleResponse[] | null> {
    return backendApiClient.request<ScheduleResponse[]>({
      method: 'GET',
      path: `/api/projects/${projectId}/schedules`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByWbsId(
    accessToken: string,
    wbsId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<ScheduleResponse[] | null> {
    return backendApiClient.request<ScheduleResponse[]>({
      method: 'GET',
      path: `/api/wbs/${wbsId}/schedules`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getCalendar(
    accessToken: string,
    projectId: number,
    query: ScheduleCalendarQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<ScheduleCalendarResponse[] | null> {
    return backendApiClient.request<ScheduleCalendarResponse[]>({
      method: 'GET',
      path: `/api/projects/${projectId}/schedules/calendar`,
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async search(
    accessToken: string,
    query: ScheduleSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<unknown> {
    return backendApiClient.request<unknown>({
      method: 'GET',
      path: '/api/schedules',
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async searchByPeriod(
    accessToken: string,
    query: SchedulePeriodSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<unknown> {
    return backendApiClient.request<unknown>({
      method: 'GET',
      path: '/api/schedules/period',
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async create(
    accessToken: string,
    projectId: number,
    request: ScheduleCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ScheduleResponse | null> {
    return backendApiClient.request<ScheduleResponse>({
      method: 'POST',
      path: `/api/projects/${projectId}/schedules`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async update(
    accessToken: string,
    id: number,
    request: ScheduleUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ScheduleResponse | null> {
    return backendApiClient.request<ScheduleResponse>({
      method: 'PUT',
      path: `/api/schedules/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async changeStatus(
    accessToken: string,
    id: number,
    status: ScheduleStatus,
    authContext?: BackendApiAuthContext,
  ): Promise<ScheduleResponse | null> {
    return backendApiClient.request<ScheduleResponse>({
      method: 'PATCH',
      path: `/api/schedules/${id}/status`,
      accessToken,
      query: { status },
      ...(authContext ? { authContext } : {}),
    });
  }

  async changeSortOrder(
    accessToken: string,
    id: number,
    sortOrder: number,
    authContext?: BackendApiAuthContext,
  ): Promise<ScheduleResponse | null> {
    return backendApiClient.request<ScheduleResponse>({
      method: 'PATCH',
      path: `/api/schedules/${id}/sort-order`,
      accessToken,
      query: { sortOrder },
      ...(authContext ? { authContext } : {}),
    });
  }

  async delete(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<void> {
    await backendApiClient.request<unknown>({
      method: 'DELETE',
      path: `/api/schedules/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const scheduleService = new ScheduleService();

import { backendApiClient } from '../../common/backend/backend-api.client.js';
import type {
  BackendApiAuthContext,
} from '../../common/backend/backend-api.types.js';
import type {
  WbsCreateRequest,
  WbsResponse,
  WbsSearchQuery,
  WbsTreeResponse,
  WbsUpdateRequest,
  WbsStatus,
} from '../types/wbs.types.js';

interface BackendRequestContext {
  accessToken: string;
  authContext?: BackendApiAuthContext;
}

type BackendQuery = Record<
  string,
  | string
  | number
  | boolean
  | null
  | undefined
  | (string | number | boolean)[]
>;

async function request<T>(
  context: BackendRequestContext,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  options?: {
    body?: unknown;
    query?: BackendQuery;
  },
): Promise<T | null> {
  return backendApiClient.request<T>({
    method,
    path,
    accessToken: context.accessToken,
    ...(context.authContext
      ? { authContext: context.authContext }
      : {}),
    ...(options?.body !== undefined
      ? { body: options.body }
      : {}),
    ...(options?.query
      ? { query: options.query }
      : {}),
  });
}

export const wbsService = {
  async create(
    context: BackendRequestContext,
    projectId: number,
    body: WbsCreateRequest,
  ): Promise<WbsResponse> {
    return (await request<WbsResponse>(
      context,
      'POST',
      `/api/projects/${projectId}/wbs`,
      { body },
    ))!;
  },

  async findById(
    context: BackendRequestContext,
    id: number,
  ): Promise<WbsResponse> {
    return (await request<WbsResponse>(
      context,
      'GET',
      `/api/wbs/${id}`,
    ))!;
  },

  async search(
    context: BackendRequestContext,
    query: WbsSearchQuery,
  ): Promise<unknown> {
    return request<unknown>(
      context,
      'GET',
      '/api/wbs',
      {
        query: query as BackendQuery,
      },
    );
  },

  async findByProjectId(
    context: BackendRequestContext,
    projectId: number,
  ): Promise<WbsResponse[]> {
    return (await request<WbsResponse[]>(
      context,
      'GET',
      `/api/projects/${projectId}/wbs`,
    ))!;
  },

  async findRootWbs(
    context: BackendRequestContext,
    projectId: number,
  ): Promise<WbsResponse[]> {
    return (await request<WbsResponse[]>(
      context,
      'GET',
      `/api/projects/${projectId}/wbs/root`,
    ))!;
  },

  async findChildren(
    context: BackendRequestContext,
    parentId: number,
  ): Promise<WbsResponse[]> {
    return (await request<WbsResponse[]>(
      context,
      'GET',
      `/api/wbs/${parentId}/children`,
    ))!;
  },

  async findTree(
    context: BackendRequestContext,
    projectId: number,
  ): Promise<WbsTreeResponse[]> {
    return (await request<WbsTreeResponse[]>(
      context,
      'GET',
      `/api/projects/${projectId}/wbs/tree`,
    ))!;
  },

  async update(
    context: BackendRequestContext,
    id: number,
    body: WbsUpdateRequest,
  ): Promise<WbsResponse> {
    return (await request<WbsResponse>(
      context,
      'PUT',
      `/api/wbs/${id}`,
      { body },
    ))!;
  },

  async changeStatus(
    context: BackendRequestContext,
    id: number,
    status: WbsStatus,
  ): Promise<WbsResponse> {
    return (await request<WbsResponse>(
      context,
      'PATCH',
      `/api/wbs/${id}/status`,
      { query: { status } },
    ))!;
  },

  async changeSortOrder(
    context: BackendRequestContext,
    id: number,
    sortOrder: number,
  ): Promise<WbsResponse> {
    return (await request<WbsResponse>(
      context,
      'PATCH',
      `/api/wbs/${id}/sort-order`,
      { query: { sortOrder } },
    ))!;
  },

  async delete(
    context: BackendRequestContext,
    id: number,
  ): Promise<void> {
    await request<null>(
      context,
      'DELETE',
      `/api/wbs/${id}`,
    );
  },
};
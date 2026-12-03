export type WbsStatus =
  | 'PLANNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'ON_HOLD'
  | 'CANCELLED';

export type WbsSortDirection = 'ASC' | 'DESC';

export interface WbsCreateRequest {
  parentId: number | null;
  wbsCode: string;
  wbsName: string;
  description?: string | null;
  status: WbsStatus;
  sortOrder: number;
}

export interface WbsUpdateRequest {
  parentId: number | null;
  wbsCode: string;
  wbsName: string;
  description?: string | null;
  status: WbsStatus;
  sortOrder: number;
}

export interface WbsSearchQuery {
  projectId?: number;
  keyword?: string;
  status?: WbsStatus;
  parentId?: number;
  sortBy?: string;
  direction?: WbsSortDirection;
  page?: number;
  size?: number;
}

export interface WbsResponse {
  id: number;
  projectId: number;
  parentId: number | null;
  wbsCode: string;
  wbsName: string;
  level: number;
  sortOrder: number;
  status: WbsStatus;
  description: string | null;
  progressRate: number | null;
  totalPlannedManDays: number;
  weightedCompletedManDays: number;
  missingEffortTaskCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WbsTreeResponse extends WbsResponse {
  children: WbsTreeResponse[];
}
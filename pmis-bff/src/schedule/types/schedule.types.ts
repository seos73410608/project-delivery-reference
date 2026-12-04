
export type ScheduleStatus =
  | 'PLANNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'ON_HOLD'
  | 'CANCELLED';

export type ScheduleSortDirection = 'ASC' | 'DESC';

export interface ScheduleCreateRequest {
  wbsId: number;
  scheduleName: string;
  startDate: string;
  endDate: string;
  status: ScheduleStatus;
  sortOrder: number;
  description?: string | null;
}

export interface ScheduleUpdateRequest {
  wbsId: number;
  scheduleName: string;
  startDate: string;
  endDate: string;
  status: ScheduleStatus;
  sortOrder: number;
  description?: string | null;
}

export interface ScheduleSearchQuery {
  projectId?: number;
  wbsId?: number;
  keyword?: string;
  status?: ScheduleStatus;
  sortBy?: string;
  direction?: ScheduleSortDirection;
  page?: number;
  size?: number;
}

export interface SchedulePeriodSearchQuery
  extends ScheduleSearchQuery {
  searchStart: string;
  searchEnd: string;
}

export interface ScheduleCalendarQuery {
  startDate: string;
  endDate: string;
  wbsId?: number;
  status?: ScheduleStatus;
}

export interface ScheduleResponse {
  id: number;
  projectId: number;
  wbsId: number;
  scheduleName: string;
  startDate: string;
  endDate: string;
  status: ScheduleStatus;
  sortOrder: number;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleCalendarResponse {
  id: number;
  projectId: number;
  wbsId: number;
  scheduleName: string;
  startDate: string;
  endDate: string;
  status: ScheduleStatus;
}

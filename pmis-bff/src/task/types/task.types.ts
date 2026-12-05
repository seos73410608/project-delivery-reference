export type TaskStatus =
  | "PLANNED"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "COMPLETED"
  | "CANCELLED";

export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type TaskSortDirection = "ASC" | "DESC";

export interface TaskCreateRequest {
  wbsId?: number | null;
  scheduleId?: number | null;
  assigneeId?: number | null;
  taskName: string;
  description?: string | null;
  status?: TaskStatus | null;
  progressRate?: number | null;
  priority?: TaskPriority | null;
  startDate?: string | null;
  endDate?: string | null;
  sortOrder?: number | null;
  plannedManDays?: number | null;
}

export interface TaskUpdateRequest {
  wbsId?: number | null;
  scheduleId?: number | null;
  assigneeId?: number | null;
  taskName: string;
  description?: string | null;
  priority: TaskPriority;
  progressRate?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  sortOrder?: number | null;
  plannedManDays?: number | null;
}

export interface TaskStatusChangeRequest {
  status: TaskStatus;
}

export interface TaskSearchQuery {
  projectId?: number;
  wbsId?: number;
  scheduleId?: number;
  assigneeId?: number;
  keyword?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  direction?: TaskSortDirection;
  page?: number;
  size?: number;
}

export interface TaskPeriodSearchQuery extends TaskSearchQuery {
  searchStart: string;
  searchEnd: string;
}

export interface TaskResponse {
  id: number;
  projectId: number;
  wbsId: number | null;
  scheduleId: number | null;
  assigneeId: number | null;
  assigneeName: string | null;
  taskName: string;
  description: string | null;
  status: TaskStatus;
  progressRate: number;
  priority: TaskPriority;
  startDate: string | null;
  endDate: string | null;
  sortOrder: number | null;
  plannedManDays: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskPageResponse {
  totalElements: number;
  totalPages: number;
  size: number;
  content: TaskResponse[];
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
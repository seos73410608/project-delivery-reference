export type IssueStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED"
  | "ON_HOLD"
  | "CANCELLED";

export type IssuePriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type IssueSortDirection = "ASC" | "DESC";

export interface IssueCreateRequest {
  title: string;
  description?: string | null;
  status: IssueStatus;
  priority: IssuePriority;
  assigneeId?: number | null;
  occurredDate?: string | null;
  dueDate?: string | null;
  sortOrder: number;
}

export interface IssueUpdateRequest {
  title: string;
  description?: string | null;
  status: IssueStatus;
  priority: IssuePriority;
  assigneeId?: number | null;
  occurredDate?: string | null;
  dueDate?: string | null;
  sortOrder: number;
}

export interface IssueStatusUpdateRequest {
  status: IssueStatus;
}

export interface IssueSearchQuery {
  projectId?: number;
  keyword?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: IssueSortDirection;
}

export interface IssueResponse {
  id: number;
  projectId: number;
  issueKey: string;
  title: string;
  description: string | null;
  status: IssueStatus;
  priority: IssuePriority;
  assigneeId: number | null;
  reporterId: number | null;
  occurredDate: string | null;
  dueDate: string | null;
  resolvedDate: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface IssuePageResponse {
  totalElements: number;
  totalPages: number;
  size: number;
  content: IssueResponse[];
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
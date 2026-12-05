
export type RiskStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "MITIGATED"
  | "CLOSED"
  | "ACCEPTED"
  | "CANCELLED";

export type RiskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type RiskProbability =
  | "LOW"
  | "MEDIUM"
  | "HIGH";

export type RiskImpact =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type RiskSortDirection = "ASC" | "DESC";

export interface RiskCreateRequest {
  title: string;
  description?: string | null;
  priority: RiskPriority;
  probability: RiskProbability;
  impact: RiskImpact;
  assigneeId?: number | null;
  reporterId?: number | null;
  identifiedDate?: string | null;
  dueDate?: string | null;
  responsePlan?: string | null;
  sortOrder?: number | null;
}

export interface RiskUpdateRequest {
  title: string;
  description?: string | null;
  priority: RiskPriority;
  probability: RiskProbability;
  impact: RiskImpact;
  assigneeId?: number | null;
  identifiedDate?: string | null;
  dueDate?: string | null;
  responsePlan?: string | null;
  sortOrder?: number | null;
}

export interface RiskStatusUpdateRequest {
  status: RiskStatus;
}

export interface RiskSearchQuery {
  projectId?: number;
  keyword?: string;
  status?: RiskStatus;
  priority?: RiskPriority;
  probability?: RiskProbability;
  impact?: RiskImpact;
  assigneeId?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: RiskSortDirection;
}

export interface RiskResponse {
  id: number;
  projectId: number;
  riskKey: string;
  title: string;
  description: string | null;
  status: RiskStatus;
  priority: RiskPriority;
  probability: RiskProbability;
  impact: RiskImpact;
  riskScore: number | null;
  assigneeId: number | null;
  reporterId: number | null;
  identifiedDate: string | null;
  dueDate: string | null;
  mitigatedDate: string | null;
  responsePlan: string | null;
  sortOrder: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface RiskPageResponse {
  totalElements: number;
  totalPages: number;
  size: number;
  content: RiskResponse[];
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

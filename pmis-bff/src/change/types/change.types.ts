
export type ChangeStatus =
  | "REQUESTED"
  | "ANALYZING"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "IMPLEMENTING"
  | "VERIFIED"
  | "CLOSED"
  | "CANCELLED";

export type ChangePriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type ChangeType =
  | "SCOPE"
  | "SCHEDULE"
  | "COST"
  | "QUALITY"
  | "TECHNICAL"
  | "INFRASTRUCTURE"
  | "SECURITY"
  | "DATA"
  | "INTERFACE"
  | "OPERATION"
  | "REQUIREMENT"
  | "OTHER";

export type ChangeImpactLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type ChangeSortDirection = "ASC" | "DESC";

export interface ChangeCreateRequest {
  title: string;
  description?: string | null;
  priority: ChangePriority;
  changeType: ChangeType;
  impactLevel: ChangeImpactLevel;
  requesterId?: number | null;
  assigneeId?: number | null;
  identifiedDate?: string | null;
  requestedDate?: string | null;
  dueDate?: string | null;
  impactAnalysis?: string | null;
  implementationPlan?: string | null;
}

export interface ChangeUpdateRequest {
  title: string;
  description?: string | null;
  priority: ChangePriority;
  changeType: ChangeType;
  impactLevel: ChangeImpactLevel;
  requesterId?: number | null;
  assigneeId?: number | null;
  identifiedDate?: string | null;
  requestedDate?: string | null;
  dueDate?: string | null;
  impactAnalysis?: string | null;
  implementationPlan?: string | null;
  sortOrder?: number | null;
}

export interface ChangeStatusUpdateRequest {
  status: ChangeStatus;
}

export interface ChangeApprovalRequest {
  approved: boolean;
  approvalComment?: string | null;
}

export interface ChangeSearchQuery {
  projectId?: number;
  keyword?: string;
  status?: ChangeStatus;
  priority?: ChangePriority;
  changeType?: ChangeType;
  impactLevel?: ChangeImpactLevel;
  requesterId?: number;
  assigneeId?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: ChangeSortDirection;
}

export interface ChangeResponse {
  id: number;
  projectId: number;
  changeKey: string;
  title: string;
  description: string | null;
  status: ChangeStatus;
  priority: ChangePriority;
  changeType: ChangeType;
  impactLevel: ChangeImpactLevel;
  requesterId: number | null;
  assigneeId: number | null;
  identifiedDate: string | null;
  requestedDate: string | null;
  dueDate: string | null;
  approvedDate: string | null;
  implementedDate: string | null;
  verifiedDate: string | null;
  closedDate: string | null;
  impactAnalysis: string | null;
  implementationPlan: string | null;
  verificationResult: string | null;
  approvalComment: string | null;
  sortOrder: number | null;
  overdue: boolean;
}

export interface ChangePageResponse {
  totalElements: number;
  totalPages: number;
  size: number;
  content: ChangeResponse[];
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

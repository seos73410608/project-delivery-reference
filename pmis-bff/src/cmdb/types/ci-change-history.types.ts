
export type CiChangeEventType =
  | "CREATED"
  | "UPDATED"
  | "STATUS_CHANGED";

export type CiChangeSortDirection = "ASC" | "DESC";

export type CiChangeSortField =
  | "id"
  | "changedAt"
  | "eventType"
  | "changedByName";

export interface CiChangeHistoryQuery {
  page?: number;
  size?: number;
  sortBy?: CiChangeSortField;
  direction?: CiChangeSortDirection;
}

export interface CiChangeDetailResponse {
  attributeKey: string;
  beforeData: unknown;
  afterData: unknown;
}

export interface CiChangeHistoryResponse {
  id: number;
  eventType: CiChangeEventType;
  changedById: number;
  changedByName: string;
  changedAt: string;
  changeSummary: string;
  details: CiChangeDetailResponse[];
}

export interface CiChangeHistoryPageResponse {
  content: CiChangeHistoryResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

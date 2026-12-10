export type RelationshipDirection =
  | "OUTGOING"
  | "INCOMING"
  | "ALL";

export type RelationshipStatus =
  | "ACTIVE"
  | "INACTIVE";

export interface CiRelationshipResponse {
  id: number;
  sourceCiId: number;
  sourceCiCode: string;
  sourceCiName: string;
  targetCiId: number;
  targetCiCode: string;
  targetCiName: string;
  relationshipTypeId: number;
  relationshipTypeCode: string;
  relationshipTypeName: string;
  description: string | null;
  status: RelationshipStatus;
  effectiveFrom: string;
  effectiveTo: string | null;
  deactivatedAt: string | null;
  deactivatedBy: number | null;
  deactivationReason: string | null;
}

export interface CiRelationshipTypeResponse {
  id: number;
  code: string;
  name: string;
  description: string | null;
  enabled: boolean;
  sortOrder: number;
}

export interface CreateCiRelationshipRequest {
  targetCiId: number;
  relationshipTypeId: number;
  description?: string | null;
}

export interface UpdateCiRelationshipRequest {
  description?: string | null;
}

export interface DeactivateCiRelationshipRequest {
  reason: string;
}

export interface GetCiRelationshipsQuery {
  direction?: RelationshipDirection;
  status?: RelationshipStatus;
  relationshipTypeId?: number;
}

export interface CreateCiRelationshipTypeRequest {
  code: string;
  name: string;
  description?: string | null;
  sortOrder: number;
}

export interface UpdateCiRelationshipTypeRequest {
  name: string;
  description?: string | null;
  sortOrder: number;
}
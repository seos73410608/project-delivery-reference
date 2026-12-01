/**
 * Operation Type
 *
 * Backend:
 * OperationType.java
 */
export type OperationType =
    | "BUSINESS_SERVICE"
    | "APPLICATION_SERVICE"
    | "INFRASTRUCTURE_SERVICE"
    | "PLATFORM_SERVICE"
    | "DATABASE_SERVICE"
    | "OTHER";


/**
 * Operation Status
 *
 * Backend:
 * OperationStatus.java
 */
export type OperationStatus =
    | "PLANNED"
    | "ACTIVE"
    | "SUSPENDED"
    | "CLOSED";


/**
 * Operation Response
 *
 * GET /api/operations
 * GET /api/operations/{id}
 * GET /api/operations/by-code/{operationCode}
 */
export interface OperationResponse {
    id: number;
    operationCode: string;
    operationName: string;
    operationType: OperationType;
    status: OperationStatus;
    managerUserId: number | null;
    managerName: string | null;
    description: string | null;
    effectiveFrom: string | null;
    effectiveTo: string | null;
    createdAt: string;
    updatedAt: string;
}


/**
 * Operation Create Request
 *
 * POST /api/operations
 *
 * operationCode is immutable after creation.
 */
export interface OperationCreateRequest {
    operationCode: string;
    operationName: string;
    operationType: OperationType;
    managerUserId?: number | null;
    description?: string | null;
    effectiveFrom?: string | null;
    effectiveTo?: string | null;
}


/**
 * Operation Update Request
 *
 * PUT /api/operations/{id}
 *
 * operationCode cannot be changed.
 */
export interface OperationUpdateRequest {
    operationName: string;
    operationType: OperationType;
    managerUserId?: number | null;
    description?: string | null;
    effectiveFrom?: string | null;
    effectiveTo?: string | null;
}


/**
 * Operation Status Change Request
 *
 * PATCH /api/operations/{id}/status
 */
export interface OperationStatusChangeRequest {
    status: OperationStatus;
}


/**
 * Operation Search Parameters
 *
 * Backend currently provides GET /api/operations
 * without search or pagination parameters.
 *
 * These parameters are for client-side filtering.
 */
export interface OperationSearchParams {
    operationCode?: string;
    operationName?: string;
    operationType?: OperationType;
    status?: OperationStatus;
}


/**
 * Operation Participant Role
 *
 * Backend:
 * OperationParticipantRole.java
 */
export type OperationParticipantRole =
    | "SERVICE_OWNER"
    | "OPERATOR"
    | "SERVICE_PROVIDER"
    | "SUPPORT_PROVIDER"
    | "CUSTOMER"
    | "PARTNER";


/**
 * Operation Participant Company Summary
 *
 * GET /api/operations/{operationId}/participants
 */
export interface OperationParticipantCompanySummary {
    id: number;
    companyCode: string;
    companyName: string;
}


/**
 * Operation Participant Organization Summary
 *
 * GET /api/operations/{operationId}/participants
 */
export interface OperationParticipantOrganizationSummary {
    id: number;
    organizationCode: string;
    organizationName: string;
}


/**
 * Operation Participant Response
 *
 * GET /api/operations/{operationId}/participants
 * GET /api/operations/{operationId}/participants/all
 */
export interface OperationParticipantResponse {
    id: number;
    role: OperationParticipantRole;
    primary: boolean;
    effectiveFrom: string;
    effectiveTo: string | null;
    description: string | null;
    company: OperationParticipantCompanySummary;
    organization: OperationParticipantOrganizationSummary | null;
}


/**
 * Operation Participant Create Request
 *
 * POST /api/operations/{operationId}/participants
 */
export interface OperationParticipantCreateRequest {
    companyId: number;
    organizationId?: number;
    role: OperationParticipantRole;
    primary?: boolean;
    effectiveFrom: string;
    description?: string;
}


/**
 * Operation Participant Primary Change Request
 *
 * PATCH /api/operations/{operationId}/participants/{participantId}/primary
 */
export interface OperationParticipantPrimaryChangeRequest {
    primary: boolean;
}


/**
 * Operation Participant Close Request
 *
 * PATCH /api/operations/{operationId}/participants/{participantId}/close
 */
export interface OperationParticipantCloseRequest {
    effectiveTo: string;
}


/**
 * Operation Participants Query
 *
 * GET /api/operations/{operationId}/participants
 */
export interface OperationParticipantsQuery {
    plannedHandoverDate?: string;
}
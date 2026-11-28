/**
 * Organization Master Data Types
 *
 * Backend:
 * - OrganizationController
 * - OrganizationResponse
 *
 * BFF:
 * - src/organization/types/organization.types.ts
 */

/**
 * API 공통 응답
 */
export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message?: string;
  data: T;
}

/**
 * 조직 유형
 */
export type OrganizationType =
  | 'HEADQUARTERS'
  | 'DIVISION'
  | 'DEPARTMENT'
  | 'TEAM'
  | 'BRANCH'
  | 'CENTER'
  | 'OTHER';

/**
 * 조직 상태
 */
export type OrganizationStatus =
  | 'ACTIVE'
  | 'INACTIVE';

/**
 * 조직 정보
 */
export interface Organization {
  id: number;
  companyId: number;
  companyCode: string;
  companyName: string;
  organizationCode: string;
  organizationName: string;
  organizationType: OrganizationType;
  parentOrganizationId: number | null;
  parentOrganizationName: string | null;
  managerUserId: number | null;
  managerName: string | null;
  status: OrganizationStatus;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * 조직 등록 요청
 */
export interface OrganizationCreateRequest {
  organizationCode: string;
  organizationName: string;
  organizationType: OrganizationType;
  parentOrganizationId?: number | null;
  managerUserId?: number | null;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  description?: string | null;
}

/**
 * 조직 수정 요청
 *
 * 조직 코드는 수정할 수 없음
 */
export interface OrganizationUpdateRequest {
  organizationName: string;
  organizationType: OrganizationType;
  parentOrganizationId?: number | null;
  managerUserId?: number | null;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  description?: string | null;
}

/**
 * 조직 상태 변경 요청
 */
export interface OrganizationStatusChangeRequest {
  status: OrganizationStatus;
}
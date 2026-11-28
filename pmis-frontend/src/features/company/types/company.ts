/**
 * Company Master Data Types
 *
 * Backend:
 * - CompanyController
 * - CompanyResponse
 *
 * BFF:
 * - src/company/types/company.types.ts
 */

/**
 * 회사 상태
 */
export type CompanyStatus =
  | 'ACTIVE'
  | 'INACTIVE';

/**
 * 회사 정보
 *
 * GET /api/companies
 * GET /api/companies/{companyId}
 */
export interface Company {
  id: number;
  companyCode: string;
  companyName: string;
  legalName: string | null;
  businessRegistrationNumber: string | null;
  countryCode: string;
  website: string | null;
  status: CompanyStatus;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * 회사 등록 요청
 *
 * POST /api/companies
 */
export interface CompanyCreateRequest {
  companyCode: string;
  companyName: string;
  legalName?: string;
  businessRegistrationNumber?: string;
  countryCode: string;
  website?: string;
  description?: string;
}

/**
 * 회사 수정 요청
 *
 * PUT /api/companies/{companyId}
 */
export interface CompanyUpdateRequest {
  companyName: string;
  legalName?: string;
  businessRegistrationNumber?: string;
  countryCode: string;
  website?: string;
  description?: string;
}

/**
 * 회사 목록 검색 조건
 *
 * GET /api/companies
 */
export interface CompanySearchParams {
  companyCode?: string;
  companyName?: string;
  businessRegistrationNumber?: string;
  countryCode?: string;
  status?: CompanyStatus;
  page?: number;
  size?: number;
  sort?: string | string[];
}

/**
 * 회사 상태 변경 요청
 *
 * PATCH /api/companies/{companyId}/status?status=
 */
export interface CompanyStatusChangeRequest {
  status: CompanyStatus;
}

/**
 * 회사 역할 배정 생성 요청
 *
 * POST /api/companies/{companyId}/roles
 */
export interface CompanyRoleAssignmentCreateRequest {
  roleCode: string;
  effectiveFrom: string;
  description?: string;
}

/**
 * 회사 역할 배정 종료 요청
 *
 * PATCH /api/companies/{companyId}/roles/{assignmentId}/close
 */
export interface CompanyRoleAssignmentCloseRequest {
  effectiveTo: string;
}

/**
 * 회사 역할 배정 정보
 *
 * GET /api/companies/{companyId}/roles
 */
export interface CompanyRoleAssignment {
  id: number;
  companyId: number;
  companyCode: string;
  companyName: string;
  companyRoleId: number;
  roleCode: string;
  roleName: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  description: string | null;
}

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
 * Spring Pageable 정렬 정보
 */
export interface PageableSort {
  empty: boolean;
  sorted: boolean;
  unsorted: boolean;
}

/**
 * Spring Pageable 상세 정보
 */
export interface PageableInfo {
  offset: number;
  sort: PageableSort;
  paged: boolean;
  pageNumber: number;
  pageSize: number;
  unpaged: boolean;
}

/**
 * 회사 목록 페이지 응답
 */
export interface CompanyPageResponse {
  totalElements: number;
  totalPages: number;
  size: number;
  content: Company[];
  number: number;
  sort: PageableSort;
  pageable: PageableInfo;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
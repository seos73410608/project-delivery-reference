
import apiClient from '@/api/client';

import type {
  ApiResponse,
  Company,
  CompanyCreateRequest,
  CompanyUpdateRequest,
  CompanySearchParams,
  CompanyStatus,
  CompanyStatusChangeRequest,
  CompanyRoleAssignment,
  CompanyRoleAssignmentCreateRequest,
  CompanyRoleAssignmentCloseRequest,
  CompanyPageResponse,
} from '../types/company';

const COMPANY_API = '/companies';

/**
 * 회사 등록
 *
 * POST /api/companies
 */
export const createCompany = async (
  request: CompanyCreateRequest,
): Promise<Company> => {
  const response = await apiClient.post<ApiResponse<Company>>(
    COMPANY_API,
    request,
  );

  return response.data.data;
};

/**
 * 회사 목록 조회
 *
 * GET /api/companies
 */
export const getCompanies = async (
  params?: CompanySearchParams,
): Promise<CompanyPageResponse> => {
  const response = await apiClient.get<
    ApiResponse<CompanyPageResponse>
  >(
    COMPANY_API,
    {
      params,
      paramsSerializer: {
        indexes: null,
      },
    },
  );

  return response.data.data;
};

/**
 * 회사 상세 조회
 *
 * GET /api/companies/{companyId}
 */
export const getCompany = async (
  companyId: number,
): Promise<Company> => {
  const response = await apiClient.get<ApiResponse<Company>>(
    `${COMPANY_API}/${companyId}`,
  );

  return response.data.data;
};

/**
 * 회사 정보 수정
 *
 * PUT /api/companies/{companyId}
 */
export const updateCompany = async (
  companyId: number,
  request: CompanyUpdateRequest,
): Promise<Company> => {
  const response = await apiClient.put<ApiResponse<Company>>(
    `${COMPANY_API}/${companyId}`,
    request,
  );

  return response.data.data;
};

/**
 * 회사 상태 변경
 *
 * PATCH /api/companies/{companyId}/status?status=
 */
export const changeCompanyStatus = async (
  companyId: number,
  status: CompanyStatus,
): Promise<Company> => {
  const request: CompanyStatusChangeRequest = {
    status,
  };

  const response = await apiClient.patch<ApiResponse<Company>>(
    `${COMPANY_API}/${companyId}/status`,
    null,
    {
      params: request,
    },
  );

  return response.data.data;
};

/**
 * 회사 역할 배정 목록 조회
 *
 * GET /api/companies/{companyId}/roles
 */
export const getCompanyRoleAssignments = async (
  companyId: number,
): Promise<CompanyRoleAssignment[]> => {
  const response = await apiClient.get<
    ApiResponse<CompanyRoleAssignment[]>
  >(
    `${COMPANY_API}/${companyId}/roles`,
  );

  return response.data.data;
};

/**
 * 회사 역할 배정 생성
 *
 * POST /api/companies/{companyId}/roles
 */
export const createCompanyRoleAssignment = async (
  companyId: number,
  request: CompanyRoleAssignmentCreateRequest,
): Promise<CompanyRoleAssignment> => {
  const response = await apiClient.post<
    ApiResponse<CompanyRoleAssignment>
  >(
    `${COMPANY_API}/${companyId}/roles`,
    request,
  );

  return response.data.data;
};

/**
 * 회사 역할 배정 종료
 *
 * PATCH /api/companies/{companyId}/roles/{assignmentId}/close
 *
 * BFF 계약:
 * Body { effectiveTo: string }
 */
export const closeCompanyRoleAssignment = async (
  companyId: number,
  assignmentId: number,
  request: CompanyRoleAssignmentCloseRequest,
): Promise<CompanyRoleAssignment> => {
  const response = await apiClient.patch<
    ApiResponse<CompanyRoleAssignment>
  >(
    `${COMPANY_API}/${companyId}/roles/${assignmentId}/close`,
    request,
  );

  return response.data.data;
};

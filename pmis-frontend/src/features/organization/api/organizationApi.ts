import apiClient from '@/api/client';

import type {
  ApiResponse,
  Organization,
  OrganizationCreateRequest,
  OrganizationUpdateRequest,
  OrganizationStatus,
  OrganizationStatusChangeRequest,
} from '../types/organization';

const ORGANIZATION_API = '/companies';

/**
 * 회사별 조직 목록 조회
 *
 * GET /api/companies/{companyId}/organizations
 */
export const getOrganizations = async (
  companyId: number,
): Promise<Organization[]> => {
  const response = await apiClient.get<
    ApiResponse<Organization[]>
  >(
    `${ORGANIZATION_API}/${companyId}/organizations`,
  );

  return response.data.data;
};

/**
 * 조직 상세 조회
 *
 * GET /api/companies/{companyId}/organizations/{organizationId}
 */
export const getOrganization = async (
  companyId: number,
  organizationId: number,
): Promise<Organization> => {
  const response = await apiClient.get<
    ApiResponse<Organization>
  >(
    `${ORGANIZATION_API}/${companyId}/organizations/${organizationId}`,
  );

  return response.data.data;
};

/**
 * 조직 등록
 *
 * POST /api/companies/{companyId}/organizations
 */
export const createOrganization = async (
  companyId: number,
  request: OrganizationCreateRequest,
): Promise<Organization> => {
  const response = await apiClient.post<
    ApiResponse<Organization>
  >(
    `${ORGANIZATION_API}/${companyId}/organizations`,
    request,
  );

  return response.data.data;
};

/**
 * 조직 정보 수정
 *
 * PUT /api/companies/{companyId}/organizations/{organizationId}
 */
export const updateOrganization = async (
  companyId: number,
  organizationId: number,
  request: OrganizationUpdateRequest,
): Promise<Organization> => {
  const response = await apiClient.put<
    ApiResponse<Organization>
  >(
    `${ORGANIZATION_API}/${companyId}/organizations/${organizationId}`,
    request,
  );

  return response.data.data;
};

/**
 * 조직 상태 변경
 *
 * PATCH /api/companies/{companyId}/organizations/{organizationId}/status?status=
 */
export const changeOrganizationStatus = async (
  companyId: number,
  organizationId: number,
  status: OrganizationStatus,
): Promise<Organization> => {
  const request: OrganizationStatusChangeRequest = {
    status,
  };

  const response = await apiClient.patch<
    ApiResponse<Organization>
  >(
    `${ORGANIZATION_API}/${companyId}/organizations/${organizationId}/status`,
    null,
    {
      params: request,
    },
  );

  return response.data.data;
};
import { beforeEach, describe, expect, it, vi } from 'vitest';

import apiClient from '@/api/client';

import {
  changeCompanyStatus,
  closeCompanyRoleAssignment,
  createCompany,
  createCompanyRoleAssignment,
  getCompanies,
  getCompany,
  getCompanyRoleAssignments,
  updateCompany,
} from './companyApi';

import type {
  ApiResponse,
  Company,
  CompanyPageResponse,
  CompanyRoleAssignment,
} from '../types/company';

vi.mock('@/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockCompany: Company = {
  id: 1,
  companyCode: 'COMP-001',
  companyName: '프리젼소프트',
  legalName: '주식회사 프리젼소프트',
  businessRegistrationNumber: '123-45-67890',
  countryCode: 'KOR',
  website: 'https://example.com',
  status: 'ACTIVE',
  description: '내부 법인',
  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-02T09:00:00',
};

const mockCompanyPage: CompanyPageResponse = {
  content: [mockCompany],
  pageable: {
    pageNumber: 0,
    pageSize: 10,
    sort: {
      empty: true,
      sorted: false,
      unsorted: true,
    },
    offset: 0,
    paged: true,
    unpaged: false,
  },
  last: true,
  totalElements: 1,
  totalPages: 1,
  size: 10,
  number: 0,
  sort: {
    empty: true,
    sorted: false,
    unsorted: true,
  },
  first: true,
  numberOfElements: 1,
  empty: false,
};

const mockRoleAssignment: CompanyRoleAssignment = {
  id: 1,
  companyId: 1,
  companyCode: 'COMP-001',
  companyName: '프리젼소프트',
  companyRoleId: 1,
  roleCode: 'INTERNAL',
  roleName: '내부 법인',
  effectiveFrom: '2026-01-01',
  effectiveTo: null,
  description: '내부 법인 역할',
};

describe('companyApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createCompany', () => {
    it('회사를 등록하고 생성 결과를 반환한다', async () => {
      const request = {
        companyCode: 'COMP-002',
        companyName: '신규 회사',
        countryCode: 'KOR',
      };

      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockCompany,
        } satisfies ApiResponse<Company>,
      });

      const result = await createCompany(request);

      expect(apiClient.post).toHaveBeenCalledWith(
        '/companies',
        request,
      );
      expect(result).toEqual(mockCompany);
    });
  });

  describe('getCompanies', () => {
    it('회사 목록을 조회하고 data를 반환한다', async () => {
      const params = {
        companyName: '프리젼',
        countryCode: 'KOR',
        status: 'ACTIVE' as const,
        page: 0,
        size: 10,
      };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockCompanyPage,
        } satisfies ApiResponse<CompanyPageResponse>,
      });

      const result = await getCompanies(params);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/companies',
        {
          params,
          paramsSerializer: {
            indexes: null,
          },
        },
      );
      expect(result).toEqual(mockCompanyPage);
    });

    it('검색 조건 없이 회사 목록을 조회한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockCompanyPage,
        } satisfies ApiResponse<CompanyPageResponse>,
      });

      const result = await getCompanies();

      expect(apiClient.get).toHaveBeenCalledWith(
        '/companies',
        {
          params: undefined,
          paramsSerializer: {
            indexes: null,
          },
        },
      );
      expect(result).toEqual(mockCompanyPage);
    });
  });

  describe('getCompany', () => {
    it('회사 상세를 조회하고 data를 반환한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockCompany,
        } satisfies ApiResponse<Company>,
      });

      const result = await getCompany(1);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/companies/1',
      );
      expect(result).toEqual(mockCompany);
    });
  });

  describe('updateCompany', () => {
    it('회사 정보를 수정하고 수정 결과를 반환한다', async () => {
      const request = {
        companyName: '수정된 회사명',
        countryCode: 'KOR',
        description: '수정된 설명',
      };

      vi.mocked(apiClient.put).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockCompany,
        } satisfies ApiResponse<Company>,
      });

      const result = await updateCompany(1, request);

      expect(apiClient.put).toHaveBeenCalledWith(
        '/companies/1',
        request,
      );
      expect(result).toEqual(mockCompany);
    });
  });

  describe('changeCompanyStatus', () => {
    it('회사 상태를 변경하고 변경 결과를 반환한다', async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockCompany,
        } satisfies ApiResponse<Company>,
      });

      const result = await changeCompanyStatus(1, 'INACTIVE');

      expect(apiClient.patch).toHaveBeenCalledWith(
        '/companies/1/status',
        null,
        {
          params: {
            status: 'INACTIVE',
          },
        },
      );
      expect(result).toEqual(mockCompany);
    });
  });

  describe('getCompanyRoleAssignments', () => {
    it('회사 역할 배정 목록을 조회하고 data를 반환한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: [mockRoleAssignment],
        } satisfies ApiResponse<CompanyRoleAssignment[]>,
      });

      const result = await getCompanyRoleAssignments(1);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/companies/1/roles',
      );
      expect(result).toEqual([mockRoleAssignment]);
    });
  });

  describe('createCompanyRoleAssignment', () => {
    it('회사 역할을 배정하고 생성 결과를 반환한다', async () => {
      const request = {
        roleCode: 'CUSTOMER',
        effectiveFrom: '2026-02-01',
        description: '고객사 역할',
      };

      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockRoleAssignment,
        } satisfies ApiResponse<CompanyRoleAssignment>,
      });

      const result = await createCompanyRoleAssignment(1, request);

      expect(apiClient.post).toHaveBeenCalledWith(
        '/companies/1/roles',
        request,
      );
      expect(result).toEqual(mockRoleAssignment);
    });
  });

  describe('closeCompanyRoleAssignment', () => {
    it('회사 역할 배정을 종료하고 종료 결과를 반환한다', async () => {
      const request = {
        effectiveTo: '2026-11-28',
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: {
            ...mockRoleAssignment,
            effectiveTo: '2026-11-28',
          },
        } satisfies ApiResponse<CompanyRoleAssignment>,
      });

      const result = await closeCompanyRoleAssignment(
        1,
        1,
        request,
      );

      expect(apiClient.patch).toHaveBeenCalledWith(
        '/companies/1/roles/1/close',
        request,
      );

      expect(result.effectiveTo).toBe('2026-11-28');
    });
  });
});
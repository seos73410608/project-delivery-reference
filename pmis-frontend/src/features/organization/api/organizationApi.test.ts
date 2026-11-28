import { beforeEach, describe, expect, it, vi } from 'vitest';

import apiClient from '@/api/client';

import {
  changeOrganizationStatus,
  createOrganization,
  getOrganization,
  getOrganizations,
  updateOrganization,
} from './organizationApi';

import type {
  ApiResponse,
  Organization,
} from '../types/organization';

vi.mock('@/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockOrganization: Organization = {
  id: 10,
  companyId: 1,
  companyCode: 'COMP-001',
  companyName: '프리젼소프트',
  organizationCode: 'ORG-001',
  organizationName: '개발본부',
  organizationType: 'DIVISION',
  parentOrganizationId: null,
  parentOrganizationName: null,
  managerUserId: 100,
  managerName: '홍길동',
  status: 'ACTIVE',
  effectiveFrom: '2026-01-01',
  effectiveTo: null,
  description: '개발 조직',
  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-02T09:00:00',
};

describe('organizationApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getOrganizations', () => {
    it('회사별 조직 목록을 조회하고 data를 반환한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: [mockOrganization],
        } satisfies ApiResponse<Organization[]>,
      });

      const result = await getOrganizations(1);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/companies/1/organizations',
      );
      expect(result).toEqual([mockOrganization]);
    });
  });

  describe('getOrganization', () => {
    it('조직 상세를 조회하고 data를 반환한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockOrganization,
        } satisfies ApiResponse<Organization>,
      });

      const result = await getOrganization(1, 10);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/companies/1/organizations/10',
      );
      expect(result).toEqual(mockOrganization);
    });
  });

  describe('createOrganization', () => {
    it('조직을 등록하고 생성 결과를 반환한다', async () => {
      const request = {
        organizationCode: 'ORG-001',
        organizationName: '개발본부',
        organizationType: 'DIVISION' as const,
        effectiveFrom: '2026-01-01',
        description: '개발 조직',
      };

      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockOrganization,
        } satisfies ApiResponse<Organization>,
      });

      const result = await createOrganization(1, request);

      expect(apiClient.post).toHaveBeenCalledWith(
        '/companies/1/organizations',
        request,
      );
      expect(result).toEqual(mockOrganization);
    });
  });

  describe('updateOrganization', () => {
    it('조직 정보를 수정하고 수정 결과를 반환한다', async () => {
      const request = {
        organizationName: '수정된 개발본부',
        organizationType: 'DIVISION' as const,
        description: '수정된 조직 설명',
      };

      vi.mocked(apiClient.put).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockOrganization,
        } satisfies ApiResponse<Organization>,
      });

      const result = await updateOrganization(1, 10, request);

      expect(apiClient.put).toHaveBeenCalledWith(
        '/companies/1/organizations/10',
        request,
      );
      expect(result).toEqual(mockOrganization);
    });
  });

  describe('changeOrganizationStatus', () => {
    it('조직 상태를 변경하고 변경 결과를 반환한다', async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: {
            ...mockOrganization,
            status: 'INACTIVE',
          },
        } satisfies ApiResponse<Organization>,
      });

      const result = await changeOrganizationStatus(
        1,
        10,
        'INACTIVE',
      );

      expect(apiClient.patch).toHaveBeenCalledWith(
        '/companies/1/organizations/10/status',
        null,
        {
          params: {
            status: 'INACTIVE',
          },
        },
      );

      expect(result.status).toBe('INACTIVE');
    });
  });
});
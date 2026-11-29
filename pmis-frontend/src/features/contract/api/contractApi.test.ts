import { beforeEach, describe, expect, it, vi } from 'vitest';

import apiClient from '@/api/client';

import {
  changeContractStatus,
  createContract,
  getContract,
  getContracts,
  updateContract,
} from './contractApi';

import type {
  ApiResponse,
  Contract,
  ContractPageResponse,
} from '../types/contract';

vi.mock('@/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockContract: Contract = {
  id: 1,
  contractCode: 'CONT-001',
  contractName: 'PMIS 구축 계약',
  contractType: 'PROJECT',
  status: 'ACTIVE',
  signedDate: '2026-01-01',
  startDate: '2026-01-05',
  endDate: '2026-12-31',
  currencyCode: 'KRW',
  contractAmount: 100000000,
  description: 'PMIS 구축 사업 계약',
  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-02T09:00:00',
};

const mockContractPage: ContractPageResponse = {
  content: [mockContract],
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

describe('contractApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createContract', () => {
    it('계약을 등록하고 생성 결과를 반환한다', async () => {
      const request = {
        contractCode: 'CONT-001',
        contractName: 'PMIS 구축 계약',
        contractType: 'PROJECT' as const,
        startDate: '2026-01-05',
        endDate: '2026-12-31',
        currencyCode: 'KRW',
        contractAmount: 100000000,
      };

      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockContract,
        } satisfies ApiResponse<Contract>,
      });

      const result = await createContract(request);

      expect(apiClient.post).toHaveBeenCalledWith(
        '/contracts',
        request,
      );
      expect(result).toEqual(mockContract);
    });
  });

  describe('getContracts', () => {
    it('계약 목록을 조회하고 data를 반환한다', async () => {
      const params = {
        contractName: 'PMIS',
        contractType: 'PROJECT' as const,
        status: 'ACTIVE' as const,
        page: 0,
        size: 10,
      };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockContractPage,
        } satisfies ApiResponse<ContractPageResponse>,
      });

      const result = await getContracts(params);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/contracts',
        { params },
      );
      expect(result).toEqual(mockContractPage);
    });

    it('검색 조건 없이 계약 목록을 조회한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockContractPage,
        } satisfies ApiResponse<ContractPageResponse>,
      });

      const result = await getContracts();

      expect(apiClient.get).toHaveBeenCalledWith(
        '/contracts',
        { params: undefined },
      );
      expect(result).toEqual(mockContractPage);
    });
  });

  describe('getContract', () => {
    it('계약 상세를 조회하고 data를 반환한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockContract,
        } satisfies ApiResponse<Contract>,
      });

      const result = await getContract(1);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/contracts/1',
      );
      expect(result).toEqual(mockContract);
    });
  });

  describe('updateContract', () => {
    it('계약 정보를 수정하고 수정 결과를 반환한다', async () => {
      const request = {
        contractName: '수정된 PMIS 구축 계약',
        contractType: 'PROJECT' as const,
        startDate: '2026-01-05',
        endDate: '2026-12-31',
        currencyCode: 'KRW',
        contractAmount: 120000000,
        description: '수정된 계약 설명',
      };

      vi.mocked(apiClient.put).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockContract,
        } satisfies ApiResponse<Contract>,
      });

      const result = await updateContract(1, request);

      expect(apiClient.put).toHaveBeenCalledWith(
        '/contracts/1',
        request,
      );
      expect(result).toEqual(mockContract);
    });
  });

  describe('changeContractStatus', () => {
    it('계약 상태를 변경하고 변경 결과를 반환한다', async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockContract,
        } satisfies ApiResponse<Contract>,
      });

      const result = await changeContractStatus(1, 'SUSPENDED');

      expect(apiClient.patch).toHaveBeenCalledWith(
        '/contracts/1/status',
        null,
        {
          params: {
            status: 'SUSPENDED',
          },
        },
      );
      expect(result).toEqual(mockContract);
    });
  });
});
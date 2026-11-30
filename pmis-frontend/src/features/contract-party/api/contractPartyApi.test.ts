import { beforeEach, describe, expect, it, vi } from 'vitest';

import apiClient from '@/api/client';

import {
  changeContractPartyPrimary,
  closeContractParty,
  createContractParty,
  getCompanyContractParties,
  getContractParties,
} from './contractPartyApi';

import type {
  ApiResponse,
} from '@/features/contract/types/contract';

import type {
  ContractParty,
} from '../types/contractParty';

vi.mock('@/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockContractParty: ContractParty = {
  id: 1,
  contractId: 10,
  contractCode: 'CONT-001',
  contractName: 'PMIS 구축 계약',

  companyId: 20,
  companyCode: 'COMP-001',
  companyName: '테스트 회사',

  organizationId: 30,
  organizationCode: 'ORG-001',
  organizationName: '개발본부',

  partyRole: 'CONTRACTOR',
  primary: true,

  effectiveFrom: '2026-01-01',
  effectiveTo: null,

  description: '주 계약사',

  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-01T09:00:00',
};

describe('contractPartyApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getContractParties', () => {
    it('계약별 당사자 목록을 조회한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: [mockContractParty],
        } satisfies ApiResponse<ContractParty[]>,
      });

      const result = await getContractParties(10);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/contracts/10/parties',
      );
      expect(result).toEqual([mockContractParty]);
    });
  });

  describe('getCompanyContractParties', () => {
    it('회사별 계약 당사자 목록을 조회한다', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: [mockContractParty],
        } satisfies ApiResponse<ContractParty[]>,
      });

      const result = await getCompanyContractParties(20);

      expect(apiClient.get).toHaveBeenCalledWith(
        '/companies/20/contract-parties',
      );
      expect(result).toEqual([mockContractParty]);
    });
  });

  describe('createContractParty', () => {
    it('계약 당사자를 등록한다', async () => {
      const request = {
        companyId: 20,
        organizationId: 30,
        partyRole: 'CONTRACTOR' as const,
        primary: true,
        effectiveFrom: '2026-01-01',
        description: '주 계약사',
      };

      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: mockContractParty,
        } satisfies ApiResponse<ContractParty>,
      });

      const result = await createContractParty(10, request);

      expect(apiClient.post).toHaveBeenCalledWith(
        '/contracts/10/parties',
        request,
      );
      expect(result).toEqual(mockContractParty);
    });
  });

  describe('closeContractParty', () => {
    it('계약 당사자 적용 기간을 종료한다', async () => {
      const request = {
        effectiveTo: '2026-12-31',
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: {
            ...mockContractParty,
            effectiveTo: '2026-12-31',
          },
        } satisfies ApiResponse<ContractParty>,
      });

      const result = await closeContractParty(
        10,
        1,
        request,
      );

      expect(apiClient.patch).toHaveBeenCalledWith(
        '/contracts/10/parties/1/close',
        null,
        {
          params: request,
        },
      );
      expect(result.effectiveTo).toBe('2026-12-31');
    });
  });

  describe('changeContractPartyPrimary', () => {
    it('주요 당사자 여부를 변경한다', async () => {
      const request = {
        primary: false,
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          code: 'SUCCESS',
          data: {
            ...mockContractParty,
            primary: false,
          },
        } satisfies ApiResponse<ContractParty>,
      });

      const result = await changeContractPartyPrimary(
        10,
        1,
        request,
      );

      expect(apiClient.patch).toHaveBeenCalledWith(
        '/contracts/10/parties/1/primary',
        null,
        {
          params: request,
        },
      );
      expect(result.primary).toBe(false);
    });
  });
});
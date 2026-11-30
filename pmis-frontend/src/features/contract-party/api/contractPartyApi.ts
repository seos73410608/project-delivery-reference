/**
 * Contract Party API
 *
 * Backend/BFF:
 * - GET    /api/contracts/:contractId/parties
 * - GET    /api/companies/:companyId/contract-parties
 * - POST   /api/contracts/:contractId/parties
 * - PATCH  /api/contracts/:contractId/parties/:partyId/close
 * - PATCH  /api/contracts/:contractId/parties/:partyId/primary
 */

import apiClient from '@/api/client';

import type {
  ApiResponse,
} from '@/features/contract/types/contract';

import type {
  ChangeContractPartyPrimaryRequest,
  CloseContractPartyRequest,
  ContractParty,
  CreateContractPartyRequest,
} from '../types/contractParty';

/**
 * 계약별 당사자 목록 조회
 */
export const getContractParties = async (
  contractId: number,
): Promise<ContractParty[]> => {
  const response = await apiClient.get<
    ApiResponse<ContractParty[]>
  >(
    `/contracts/${contractId}/parties`,
  );

  return response.data.data;
};

/**
 * 회사별 계약 당사자 목록 조회
 */
export const getCompanyContractParties = async (
  companyId: number,
): Promise<ContractParty[]> => {
  const response = await apiClient.get<
    ApiResponse<ContractParty[]>
  >(
    `/companies/${companyId}/contract-parties`,
  );

  return response.data.data;
};

/**
 * 계약 당사자 등록
 */
export const createContractParty = async (
  contractId: number,
  request: CreateContractPartyRequest,
): Promise<ContractParty> => {
  const response = await apiClient.post<
    ApiResponse<ContractParty>
  >(
    `/contracts/${contractId}/parties`,
    request,
  );

  return response.data.data;
};

/**
 * 계약 당사자 종료
 */
export const closeContractParty = async (
  contractId: number,
  partyId: number,
  request: CloseContractPartyRequest,
): Promise<ContractParty> => {
  const response = await apiClient.patch<
    ApiResponse<ContractParty>
  >(
    `/contracts/${contractId}/parties/${partyId}/close`,
    null,
    {
      params: request,
    },
  );

  return response.data.data;
};

/**
 * 주요 당사자 여부 변경
 */
export const changeContractPartyPrimary = async (
  contractId: number,
  partyId: number,
  request: ChangeContractPartyPrimaryRequest,
): Promise<ContractParty> => {
  const response = await apiClient.patch<
    ApiResponse<ContractParty>
  >(
    `/contracts/${contractId}/parties/${partyId}/primary`,
    null,
    {
      params: request,
    },
  );

  return response.data.data;
};
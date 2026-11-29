import apiClient from '@/api/client';

import type {
  ApiResponse,
  Contract,
  ContractCreateRequest,
  ContractUpdateRequest,
  ContractSearchParams,
  ContractStatus,
  ContractStatusChangeRequest,
  ContractPageResponse,
} from '../types/contract';

const CONTRACT_API = '/contracts';

/**
 * 계약 등록
 *
 * POST /api/contracts
 */
export const createContract = async (
  request: ContractCreateRequest,
): Promise<Contract> => {
  const response = await apiClient.post<ApiResponse<Contract>>(
    CONTRACT_API,
    request,
  );

  return response.data.data;
};

/**
 * 계약 목록 조회
 *
 * GET /api/contracts
 */
export const getContracts = async (
  params?: ContractSearchParams,
): Promise<ContractPageResponse> => {
  const response = await apiClient.get<
    ApiResponse<ContractPageResponse>
  >(
    CONTRACT_API,
    { params },
  );

  return response.data.data;
};

/**
 * 계약 상세 조회
 *
 * GET /api/contracts/{contractId}
 */
export const getContract = async (
  contractId: number,
): Promise<Contract> => {
  const response = await apiClient.get<ApiResponse<Contract>>(
    `${CONTRACT_API}/${contractId}`,
  );

  return response.data.data;
};

/**
 * 계약 정보 수정
 *
 * PUT /api/contracts/{contractId}
 */
export const updateContract = async (
  contractId: number,
  request: ContractUpdateRequest,
): Promise<Contract> => {
  const response = await apiClient.put<ApiResponse<Contract>>(
    `${CONTRACT_API}/${contractId}`,
    request,
  );

  return response.data.data;
};

/**
 * 계약 상태 변경
 *
 * PATCH /api/contracts/{contractId}/status?status=
 */
export const changeContractStatus = async (
  contractId: number,
  status: ContractStatus,
): Promise<Contract> => {
  const request: ContractStatusChangeRequest = {
    status,
  };

  const response = await apiClient.patch<ApiResponse<Contract>>(
    `${CONTRACT_API}/${contractId}/status`,
    null,
    {
      params: request,
    },
  );

  return response.data.data;
};
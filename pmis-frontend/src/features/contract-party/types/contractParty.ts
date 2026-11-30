/**
 * Contract Party Types
 *
 * Backend:
 * - ContractPartyController
 * - ContractPartyResponse
 *
 * BFF:
 * - src/contract-party/types/contract-party.types.ts
 */

/**
 * 계약 당사자 역할
 */
export type ContractPartyRole =
  | 'CLIENT'
  | 'CONTRACTOR'
  | 'SUBCONTRACTOR'
  | 'SUPPLIER'
  | 'PARTNER';

/**
 * 계약 당사자 정보
 */
export interface ContractParty {
  id: number;
  contractId: number;
  contractCode: string;
  contractName: string;

  companyId: number;
  companyCode: string;
  companyName: string;

  organizationId: number | null;
  organizationCode: string | null;
  organizationName: string | null;

  partyRole: ContractPartyRole;
  primary: boolean;

  effectiveFrom: string;
  effectiveTo: string | null;

  description: string | null;

  createdAt: string;
  updatedAt: string;
}

/**
 * 계약 당사자 등록 요청
 */
export interface CreateContractPartyRequest {
  companyId: number;
  organizationId?: number;
  partyRole: ContractPartyRole;
  primary?: boolean;
  effectiveFrom: string;
  description?: string;
}

/**
 * 계약 당사자 종료 요청
 */
export interface CloseContractPartyRequest {
  effectiveTo: string;
}

/**
 * 주요 당사자 변경 요청
 */
export interface ChangeContractPartyPrimaryRequest {
  primary: boolean;
}

/**
 * 계약 당사자 역할 표시명
 */
export const CONTRACT_PARTY_ROLE_LABELS: Record<
  ContractPartyRole,
  string
> = {
  CLIENT: '발주사',
  CONTRACTOR: '계약사',
  SUBCONTRACTOR: '하도급사',
  SUPPLIER: '공급사',
  PARTNER: '협력사',
};
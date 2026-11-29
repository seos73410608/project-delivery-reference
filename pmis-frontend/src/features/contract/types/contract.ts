/**
 * Contract Master Data Types
 *
 * Backend:
 * - ContractController
 * - ContractResponse
 *
 * BFF:
 * - src/contract/types/contract.types.ts
 */

/**
 * 계약 유형
 */
export type ContractType =
  | 'PROJECT'
  | 'MAINTENANCE'
  | 'OPERATION'
  | 'SUPPLY'
  | 'SERVICE'
  | 'OTHER';

/**
 * 계약 상태
 */
export type ContractStatus =
  | 'DRAFT'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'COMPLETED'
  | 'EXPIRED'
  | 'TERMINATED';

/**
 * 계약 정보
 */
export interface Contract {
  id: number;
  contractCode: string;
  contractName: string;
  contractType: ContractType;
  status: ContractStatus;
  signedDate: string | null;
  startDate: string;
  endDate: string;
  currencyCode: string;
  contractAmount: number | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * 계약 등록 요청
 */
export interface ContractCreateRequest {
  contractCode: string;
  contractName: string;
  contractType: ContractType;
  signedDate?: string;
  startDate: string;
  endDate: string;
  currencyCode: string;
  contractAmount?: number;
  description?: string;
}

/**
 * 계약 수정 요청
 *
 * 계약 코드는 수정할 수 없음
 */
export interface ContractUpdateRequest {
  contractName: string;
  contractType: ContractType;
  signedDate?: string;
  startDate: string;
  endDate: string;
  currencyCode: string;
  contractAmount?: number;
  description?: string;
}

/**
 * 계약 목록 검색 조건
 */
export interface ContractSearchParams {
  contractCode?: string;
  contractName?: string;
  contractType?: ContractType;
  status?: ContractStatus;
  page?: number;
  size?: number;
  sort?: string | string[];
}

/**
 * 계약 상태 변경 요청
 */
export interface ContractStatusChangeRequest {
  status: ContractStatus;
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
 * 계약 목록 페이지 응답
 */
export interface ContractPageResponse {
  totalElements: number;
  totalPages: number;
  size: number;
  content: Contract[];
  number: number;
  sort: PageableSort;
  pageable: PageableInfo;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
/**
 * Contract Master Data Labels
 */

import type {
  ContractStatus,
  ContractType,
} from './contract';

/**
 * 계약 유형 표시명
 */
export const CONTRACT_TYPE_LABELS: Record<
  ContractType,
  string
> = {
  PROJECT: '프로젝트',
  MAINTENANCE: '유지보수',
  OPERATION: '운영',
  SUPPLY: '물품 공급',
  SERVICE: '서비스',
  OTHER: '기타',
};

/**
 * 계약 상태 표시명
 */
export const CONTRACT_STATUS_LABELS: Record<
  ContractStatus,
  string
> = {
  DRAFT: '작성 중',
  ACTIVE: '진행 중',
  SUSPENDED: '일시 중지',
  COMPLETED: '완료',
  EXPIRED: '기간 만료',
  TERMINATED: '해지',
};

/**
 * 계약 유형 선택 옵션
 */
export const CONTRACT_TYPE_OPTIONS = Object.entries(
  CONTRACT_TYPE_LABELS,
).map(([value, label]) => ({
  value: value as ContractType,
  label,
}));

/**
 * 계약 상태 선택 옵션
 */
export const CONTRACT_STATUS_OPTIONS = Object.entries(
  CONTRACT_STATUS_LABELS,
).map(([value, label]) => ({
  value: value as ContractStatus,
  label,
}));
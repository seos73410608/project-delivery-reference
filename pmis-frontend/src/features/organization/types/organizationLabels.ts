import type {
  OrganizationStatus,
  OrganizationType,
} from './organization';

/**
 * 조직 유형 표시명
 */
export const ORGANIZATION_TYPE_LABELS: Record<
  OrganizationType,
  string
> = {
  HEADQUARTERS: '본사',
  DIVISION: '사업부',
  DEPARTMENT: '부서',
  TEAM: '팀',
  BRANCH: '지점',
  CENTER: '센터',
  OTHER: '기타',
};

/**
 * 조직 상태 표시명
 */
export const ORGANIZATION_STATUS_LABELS: Record<
  OrganizationStatus,
  string
> = {
  ACTIVE: '활성',
  INACTIVE: '비활성',
};

/**
 * 조직 유형 표시명 조회
 */
export const getOrganizationTypeLabel = (
  type: OrganizationType,
): string => ORGANIZATION_TYPE_LABELS[type];

/**
 * 조직 상태 표시명 조회
 */
export const getOrganizationStatusLabel = (
  status: OrganizationStatus,
): string => ORGANIZATION_STATUS_LABELS[status];
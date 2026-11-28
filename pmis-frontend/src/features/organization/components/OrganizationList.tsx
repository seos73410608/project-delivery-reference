import type { Organization } from '../types/organization';

import {
  getOrganizationStatusLabel,
  getOrganizationTypeLabel,
} from '../types/organizationLabels';

interface OrganizationListProps {
  organizations: Organization[];
  onSelect: (organization: Organization) => void;
}

const OrganizationList = ({
  organizations,
  onSelect,
}: OrganizationListProps) => {
  if (organizations.length === 0) {
    return (
      <div className="organization-list__empty">
        조회된 조직이 없습니다.
      </div>
    );
  }

  return (
    <div className="organization-list__wrapper">
      <table className="organization-list">
        <thead>
          <tr>
            <th>조직 코드</th>
            <th>조직명</th>
            <th>조직 유형</th>
            <th>상위 조직</th>
            <th>책임자</th>
            <th>상태</th>
            <th>시작일</th>
            <th>종료일</th>
          </tr>
        </thead>

        <tbody>
          {organizations.map((organization) => (
            <tr
              key={organization.id}
              onClick={() => onSelect(organization)}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' ||
                  event.key === ' '
                ) {
                  event.preventDefault();
                  onSelect(organization);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`${organization.organizationName} 상세 조회`}
            >
              <td>{organization.organizationCode}</td>

              <td>{organization.organizationName}</td>

              <td>
                {getOrganizationTypeLabel(
                  organization.organizationType,
                )}
              </td>

              <td>
                {organization.parentOrganizationName ?? '-'}
              </td>

              <td>
                {organization.managerName ?? '-'}
              </td>

              <td>
                <span
                  className={`organization-status organization-status--${organization.status.toLowerCase()}`}
                >
                  {getOrganizationStatusLabel(
                    organization.status,
                  )}
                </span>
              </td>

              <td>{organization.effectiveFrom ?? '-'}</td>

              <td>{organization.effectiveTo ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrganizationList;
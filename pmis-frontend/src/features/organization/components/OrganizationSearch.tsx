import type {
  OrganizationStatus,
  OrganizationType,
} from '../types/organization';

import {
  ORGANIZATION_STATUS_LABELS,
  ORGANIZATION_TYPE_LABELS,
} from '../types/organizationLabels';

export interface OrganizationSearchParams {
  keyword: string;
  organizationType: OrganizationType | '';
  status: OrganizationStatus | '';
}

interface OrganizationSearchProps {
  searchParams: OrganizationSearchParams;
  onSearchParamsChange: (
    params: OrganizationSearchParams,
  ) => void;
  onSearch: () => void;
  onReset: () => void;
}

const OrganizationSearch = ({
  searchParams,
  onSearchParamsChange,
  onSearch,
  onReset,
}: OrganizationSearchProps) => {
  const handleChange = (
    field: keyof OrganizationSearchParams,
    value: string,
  ) => {
    onSearchParamsChange({
      ...searchParams,
      [field]: value,
    });
  };

  return (
    <section className="organization-search">
      <div className="organization-search__field">
        <label htmlFor="organization-keyword">
          조직명 / 조직 코드
        </label>

        <input
          id="organization-keyword"
          type="text"
          value={searchParams.keyword}
          placeholder="조직명 또는 조직 코드를 입력하세요."
          onChange={(event) =>
            handleChange('keyword', event.target.value)
          }
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              onSearch();
            }
          }}
        />
      </div>

      <div className="organization-search__field">
        <label htmlFor="organization-type">
          조직 유형
        </label>

        <select
          id="organization-type"
          value={searchParams.organizationType}
          onChange={(event) =>
            handleChange(
              'organizationType',
              event.target.value,
            )
          }
        >
          <option value="">전체</option>

          {Object.entries(ORGANIZATION_TYPE_LABELS).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </select>
      </div>

      <div className="organization-search__field">
        <label htmlFor="organization-status">
          상태
        </label>

        <select
          id="organization-status"
          value={searchParams.status}
          onChange={(event) =>
            handleChange('status', event.target.value)
          }
        >
          <option value="">전체</option>

          {Object.entries(ORGANIZATION_STATUS_LABELS).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </select>
      </div>

      <div className="organization-search__actions">
        <button type="button" onClick={onSearch}>
          검색
        </button>

        <button type="button" onClick={onReset}>
          초기화
        </button>
      </div>
    </section>
  );
};

export default OrganizationSearch;
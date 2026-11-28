import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  useNavigate,
  useParams,
} from 'react-router-dom';

import { getApiErrorMessage } from '@/api/error';

import {
  getOrganizations,
} from '../api/organizationApi';

import OrganizationList from '../components/OrganizationList';
import OrganizationSearch from '../components/OrganizationSearch';

import type {
  Organization,
  OrganizationStatus,
  OrganizationType,
} from '../types/organization';

import type {
  OrganizationSearchParams,
} from '../components/OrganizationSearch';

import './OrganizationPage.css';

const INITIAL_SEARCH_PARAMS: OrganizationSearchParams = {
  keyword: '',
  organizationType: '',
  status: '',
};

const OrganizationPage = () => {
  const navigate = useNavigate();
  const { companyId } = useParams<{ companyId: string }>();

  const parsedCompanyId = Number(companyId);

  const [organizations, setOrganizations] = useState<
    Organization[]
  >([]);

  const [searchParams, setSearchParams] =
    useState<OrganizationSearchParams>(
      INITIAL_SEARCH_PARAMS,
    );

  const [appliedSearchParams, setAppliedSearchParams] =
    useState<OrganizationSearchParams>(
      INITIAL_SEARCH_PARAMS,
    );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrganizations = useCallback(async () => {
    if (
      !Number.isInteger(parsedCompanyId) ||
      parsedCompanyId <= 0
    ) {
      setError('올바르지 않은 회사 ID입니다.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await getOrganizations(parsedCompanyId);

      setOrganizations(result);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          '조직 목록을 불러오지 못했습니다.',
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [parsedCompanyId]);

  useEffect(() => {
    void loadOrganizations();
  }, [loadOrganizations]);

  const filteredOrganizations = useMemo(() => {
    const keyword = appliedSearchParams.keyword
      .trim()
      .toLowerCase();

    return organizations.filter((organization) => {
      const matchesKeyword =
        keyword.length === 0 ||
        organization.organizationName
          .toLowerCase()
          .includes(keyword) ||
        organization.organizationCode
          .toLowerCase()
          .includes(keyword);

      const matchesType =
        appliedSearchParams.organizationType === '' ||
        organization.organizationType ===
          (appliedSearchParams.organizationType as OrganizationType);

      const matchesStatus =
        appliedSearchParams.status === '' ||
        organization.status ===
          (appliedSearchParams.status as OrganizationStatus);

      return (
        matchesKeyword &&
        matchesType &&
        matchesStatus
      );
    });
  }, [organizations, appliedSearchParams]);

  const handleSearch = () => {
    setAppliedSearchParams(searchParams);
  };

  const handleReset = () => {
    setSearchParams(INITIAL_SEARCH_PARAMS);
    setAppliedSearchParams(INITIAL_SEARCH_PARAMS);
  };

  const handleSelect = (organization: Organization) => {
    navigate(
      `/company/${parsedCompanyId}/organization/${organization.id}`,
    );
  };

  const handleCreate = () => {
    navigate(
      `/company/${parsedCompanyId}/organization/create`,
    );
  };

  return (
    <main className="organization-page">
      <header className="organization-page__header">
        <div>
          <h1>조직 관리</h1>
          <p>회사에 소속된 조직 정보를 관리합니다.</p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          disabled={
            !Number.isInteger(parsedCompanyId) ||
            parsedCompanyId <= 0
          }
        >
          조직 등록
        </button>
      </header>

      <OrganizationSearch
        searchParams={searchParams}
        onSearchParamsChange={setSearchParams}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {loading ? (
        <div className="organization-page__message">
          조직 목록을 불러오는 중입니다.
        </div>
      ) : error ? (
        <div
          className="organization-page__error"
          role="alert"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => void loadOrganizations()}
          >
            다시 시도
          </button>
        </div>
      ) : (
        <>
          <div className="organization-page__summary">
            조회 결과 {filteredOrganizations.length}건
          </div>

          <OrganizationList
            organizations={filteredOrganizations}
            onSelect={handleSelect}
          />
        </>
      )}
    </main>
  );
};

export default OrganizationPage;
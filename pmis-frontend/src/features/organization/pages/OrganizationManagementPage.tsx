
import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { Building2, Plus } from 'lucide-react';

import { useAuth } from '@/features/auth/context/AuthProvider';

import { getCompanies } from '@/features/company/api/companyApi';

import type {
  Company,
} from '@/features/company/types/company';

import {
  getOrganizations,
} from '../api/organizationApi';

import type {
  Organization,
} from '../types/organization';

import type {
  OrganizationSearchParams,
} from '../components/OrganizationSearch';

import OrganizationSearch from '../components/OrganizationSearch';
import OrganizationList from '../components/OrganizationList';

import './OrganizationPage.css';

const COMPANY_PAGE_SIZE = 10;

const INITIAL_SEARCH_PARAMS: OrganizationSearchParams = {
  keyword: '',
  organizationType: '',
  status: '',
};

function OrganizationManagementPage() {
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const { user } = useAuth();

  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [companies, setCompanies] = useState<Company[]>([]);

  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(
    () => {
      const value = searchParams.get('companyId');

      if (!value || !/^\d+$/.test(value)) {
        return null;
      }

      const parsed = Number(value);

      return Number.isSafeInteger(parsed) && parsed > 0
        ? parsed
        : null;
    },
  );

  const [organizations, setOrganizations] = useState<Organization[]>([]);

  const [searchValues, setSearchValues] =
    useState<OrganizationSearchParams>(INITIAL_SEARCH_PARAMS);

  const [appliedSearchValues, setAppliedSearchValues] =
    useState<OrganizationSearchParams>(INITIAL_SEARCH_PARAMS);

  const [isLoadingCompanies, setIsLoadingCompanies] = useState(true);

  const [isLoadingOrganizations, setIsLoadingOrganizations] = useState(false);

  const [companyError, setCompanyError] = useState<string | null>(null);

  const [organizationError, setOrganizationError] =
    useState<string | null>(null);

  const selectedCompany = companies.find(
    (company) => company.id === selectedCompanyId,
  );

  const loadCompanies = useCallback(async () => {
    setIsLoadingCompanies(true);
    setCompanyError(null);

    try {
      const firstPage = await getCompanies({
        page: 0,
        size: COMPANY_PAGE_SIZE,
        sort: ['companyName,asc'],
      });

      const allCompanies = [...firstPage.content];

      for (
        let page = 1;
        page < firstPage.totalPages;
        page += 1
      ) {
        const response = await getCompanies({
          page,
          size: COMPANY_PAGE_SIZE,
          sort: ['companyName,asc'],
        });

        allCompanies.push(...response.content);
      }

      setCompanies(allCompanies);

      setSelectedCompanyId((currentId) => {
        if (
          currentId !== null &&
          allCompanies.some((company) => company.id === currentId)
        ) {
          return currentId;
        }

        return null;
      });
    } catch {
      setCompanyError('회사 목록을 불러오지 못했습니다.');
    } finally {
      setIsLoadingCompanies(false);
    }
  }, []);

  const loadOrganizations = useCallback(async (companyId: number) => {
    setIsLoadingOrganizations(true);
    setOrganizationError(null);

    try {
      const response = await getOrganizations(companyId);
      setOrganizations(response);
    } catch {
      setOrganizations([]);
      setOrganizationError('조직 목록을 불러오지 못했습니다.');
    } finally {
      setIsLoadingOrganizations(false);
    }
  }, []);

  useEffect(() => {
    void loadCompanies();
  }, [loadCompanies]);

  useEffect(() => {
    if (selectedCompanyId === null) {
      setOrganizations([]);
      setOrganizationError(null);
      return;
    }

    void loadOrganizations(selectedCompanyId);
  }, [selectedCompanyId, loadOrganizations]);

  const handleCompanyChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const value = event.target.value;
    const companyId = value ? Number(value) : null;

    setSelectedCompanyId(companyId);

    if (companyId === null) {
      setSearchParams({});
    } else {
      setSearchParams({
        companyId: String(companyId),
      });
    }

    setSearchValues(INITIAL_SEARCH_PARAMS);
    setAppliedSearchValues(INITIAL_SEARCH_PARAMS);
  };

  const handleSearchParamsChange = (
    nextParams: OrganizationSearchParams,
  ) => {
    setSearchValues(nextParams);
  };

  const handleSearch = () => {
    setAppliedSearchValues(searchValues);
  };

  const handleReset = () => {
    setSearchValues(INITIAL_SEARCH_PARAMS);
    setAppliedSearchValues(INITIAL_SEARCH_PARAMS);
  };

  const filteredOrganizations = organizations.filter((organization) => {
    const keyword = appliedSearchValues.keyword.trim().toLowerCase();

    const matchesKeyword =
      !keyword ||
      organization.organizationName.toLowerCase().includes(keyword) ||
      organization.organizationCode.toLowerCase().includes(keyword);

    const matchesType =
      !appliedSearchValues.organizationType ||
      organization.organizationType === appliedSearchValues.organizationType;

    const matchesStatus =
      !appliedSearchValues.status ||
      organization.status === appliedSearchValues.status;

    return matchesKeyword && matchesType && matchesStatus;
  });

  const handleCompanyCreate = () => {
    if (!isAdmin) {
      return;
    }

    navigate('/company/create');
  };

  const handleCreate = () => {
    if (selectedCompanyId === null) {
      return;
    }

    navigate(`/company/${selectedCompanyId}/organization/create`, {
      state: {
        from: `/organization?companyId=${selectedCompanyId}`,
      },
    });
  };

  const handleSelect = (organization: Organization) => {
    if (selectedCompanyId === null) {
      return;
    }

    navigate(
      `/company/${selectedCompanyId}/organization/${organization.id}`,
      {
        state: {
          from: `/organization?companyId=${selectedCompanyId}`,
        },
      },
    );
  };

  return (
    <div className="organization-page">
      <div className="organization-page-header">
        <div>
          <h1>조직 관리</h1>
          <p>회사별 조직 정보를 통합 관리합니다.</p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="organization-create-button"
            onClick={handleCompanyCreate}
          >
            <Plus size={16} />
            회사 등록
          </button>
        )}
      </div>

      <section className="organization-search-section">
        <div className="organization-company-selector">
          <label htmlFor="organization-company">
            <Building2 size={16} />
            관리 회사
          </label>

          <select
            id="organization-company"
            value={selectedCompanyId ?? ''}
            onChange={handleCompanyChange}
            disabled={isLoadingCompanies || companies.length === 0}
          >
            <option value="">
              {isLoadingCompanies
                ? '회사 목록을 불러오는 중...'
                : '회사를 선택하세요'}
            </option>

            {companies.map((company) => (
              <option
                key={company.id}
                value={company.id}
              >
                {company.companyName} ({company.companyCode})
              </option>
            ))}
          </select>
        </div>
      </section>

      {companyError && (
        <div
          className="organization-error"
          role="alert"
        >
          <p>{companyError}</p>

          <button
            type="button"
            onClick={() => void loadCompanies()}
          >
            다시 시도
          </button>
        </div>
      )}

      {!isLoadingCompanies &&
        !companyError &&
        companies.length === 0 && (
          <section className="organization-empty-state">
            <Building2 size={36} />

            <h2>등록된 회사가 없습니다.</h2>

            <p>
              조직을 관리하려면 먼저 회사를 등록해야 합니다.
            </p>

            {isAdmin && (
              <button
                type="button"
                onClick={handleCompanyCreate}
              >
                <Plus size={16} />
                회사 등록
              </button>
            )}
          </section>
        )}

      {!isLoadingCompanies &&
        !companyError &&
        companies.length > 0 &&
        selectedCompanyId === null && (
          <section className="organization-empty-state">
            <Building2 size={36} />

            <h2>관리할 회사를 선택하세요.</h2>

            <p>
              회사를 선택하면 해당 회사에 등록된 조직을 조회할 수 있습니다.
            </p>
          </section>
        )}

      {selectedCompanyId !== null && (
        <>
          <div className="organization-management-heading">
            <div>
              <h2>
                {selectedCompany?.companyName ?? '선택 회사'} 조직 목록
              </h2>

              <p>
                {selectedCompany?.companyCode ?? ''}
              </p>
            </div>

            <button
              type="button"
              className="organization-create-button"
              onClick={handleCreate}
            >
              <Plus size={16} />
              조직 등록
            </button>
          </div>

          <OrganizationSearch
            searchParams={searchValues}
            onSearchParamsChange={handleSearchParamsChange}
            onSearch={handleSearch}
            onReset={handleReset}
          />

          {organizationError && (
            <div
              className="organization-error"
              role="alert"
            >
              <p>{organizationError}</p>

              <button
                type="button"
                onClick={() => void loadOrganizations(selectedCompanyId)}
              >
                다시 시도
              </button>
            </div>
          )}

          {isLoadingOrganizations ? (
            <div className="organization-loading">
              조직 목록을 불러오는 중입니다.
            </div>
          ) : !organizationError ? (
            <OrganizationList
              organizations={filteredOrganizations}
              onSelect={handleSelect}
            />
          ) : null}
        </>
      )}
    </div>
  );
}

export default OrganizationManagementPage;

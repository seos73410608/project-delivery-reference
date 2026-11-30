
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { useNavigate } from 'react-router-dom';

import { Plus } from 'lucide-react';

import { useAuth } from '@/features/auth/context/AuthProvider';

import CompanyList from '../components/CompanyList';
import CompanySearch from '../components/CompanySearch';

import { getCompanies } from '../api/companyApi';

import type {
  Company,
  CompanySearchParams,
} from '../types/company';

import './CompanyPage.css';


const DEFAULT_PAGE_SIZE = 10;

const INITIAL_SEARCH_PARAMS: CompanySearchParams = {
  companyCode: undefined,
  companyName: undefined,
  businessRegistrationNumber: undefined,
  countryCode: undefined,
  status: undefined,
  page: 0,
  size: DEFAULT_PAGE_SIZE,
};


function CompanyPage() {

  const navigate = useNavigate();

  const { user } = useAuth();

  const isAdmin = user?.role === 'ROLE_ADMIN';

  const requestSequenceRef = useRef(0);


  const [companies, setCompanies] =
    useState<Company[]>([]);

  const [searchParams, setSearchParams] =
    useState<CompanySearchParams>(
      INITIAL_SEARCH_PARAMS,
    );

  const [page, setPage] = useState(0);

  const [totalPages, setTotalPages] = useState(0);

  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);


  /**
   * 회사 목록 조회
   */
  const fetchCompanies = useCallback(
    async (params: CompanySearchParams) => {

      const requestSequence =
        ++requestSequenceRef.current;

      try {

        setLoading(true);
        setError(null);

        const response = await getCompanies(params);

        if (
          requestSequence !== requestSequenceRef.current
        ) {
          return;
        }

        setCompanies(response.content);
        setPage(response.number);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);

      } catch (err) {

        if (
          requestSequence !== requestSequenceRef.current
        ) {
          return;
        }

        console.error('회사 목록 조회 실패:', err);

        setCompanies([]);
        setTotalPages(0);
        setTotalElements(0);

        setError(
          '회사 목록을 불러오지 못했습니다.',
        );

      } finally {

        if (
          requestSequence === requestSequenceRef.current
        ) {
          setLoading(false);
        }

      }

    },
    [],
  );


  /**
   * 최초 회사 목록 조회 및 언마운트 처리
   */
  useEffect(() => {

    fetchCompanies(INITIAL_SEARCH_PARAMS);

    return () => {
      requestSequenceRef.current += 1;
    };

  }, [fetchCompanies]);


  /**
   * 회사 등록 화면 이동
   */
  const handleCreate = () => {

    if (!isAdmin) {
      return;
    }

    navigate('/company/create');

  };


  /**
   * 회사 상세 화면 이동
   */
  const handleCompanyClick = (company: Company) => {

    navigate(`/company/${company.id}/detail`);

  };


  /**
   * 검색
   */
  const handleSearch = (params: CompanySearchParams) => {

    const newParams: CompanySearchParams = {
      ...params,
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    };

    setSearchParams(newParams);
    setPage(0);

    fetchCompanies(newParams);

  };


  /**
   * 검색 조건 초기화
   */
  const handleReset = () => {

    setSearchParams(INITIAL_SEARCH_PARAMS);
    setPage(0);

    fetchCompanies(INITIAL_SEARCH_PARAMS);

  };


  /**
   * 페이지 변경
   */
  const handlePageChange = (nextPage: number) => {

    if (
      nextPage < 0 ||
      nextPage >= totalPages
    ) {
      return;
    }

    const newParams: CompanySearchParams = {
      ...searchParams,
      page: nextPage,
      size: DEFAULT_PAGE_SIZE,
    };

    setSearchParams(newParams);

    fetchCompanies(newParams);

  };


  return (
    <div className="page company-page">

      {/* Page Header */}

      <section className="page__header company-page__header">

        <div className="page__header-content">

          <div className="page__eyebrow">
            ENTERPRISE MASTER DATA
          </div>

          <h1 className="page__title">
            회사 관리
          </h1>

          <p className="page__description">
            회사 정보를 조회하고 관리합니다.
          </p>

        </div>

        <div className="company-page__header-actions">

          <div className="company-page__summary">

            <span className="company-page__summary-label">
              전체 회사
            </span>

            <strong className="company-page__summary-value">
              {totalElements}
            </strong>

            <span className="company-page__summary-unit">
              건
            </span>

          </div>

          {isAdmin && (
            <button
              type="button"
              className="button button--primary"
              onClick={handleCreate}
            >
              <Plus size={16} />
              회사 등록
            </button>
          )}

        </div>

      </section>


      {/* Search */}

      <section className="company-page__search">

        <CompanySearch
          onSearch={handleSearch}
          onReset={handleReset}
        />

      </section>


      {/* Error */}

      {error && (

        <div
          className="state state--error company-page__error"
          role="alert"
        >

          <span className="state__icon">
            !
          </span>

          <span className="state__description">
            {error}
          </span>

        </div>

      )}


      {/* Company List */}

      <section className="company-page__content">

        <div className="company-page__content-header">

          <div>

            <h2 className="company-page__content-title">
              회사 목록
            </h2>

            <p className="company-page__content-description">
              등록된 회사 정보를 조회할 수 있습니다.
            </p>

          </div>

          <div className="company-page__content-count">
            총{' '}

            <strong>
              {totalElements}
            </strong>

            건
          </div>

        </div>

        <CompanyList
          companies={companies}
          loading={loading}
          onCompanyClick={handleCompanyClick}
        />

      </section>


      {/* Pagination */}

      {!loading && !error && totalPages > 0 && (

        <div className="company-page__pagination">

          <button
            type="button"
            className="button button--secondary"
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 0}
          >
            이전
          </button>

          <div className="company-page__pagination-info">

            <strong>
              {page + 1}
            </strong>

            <span>/</span>

            <span>
              {totalPages}
            </span>

          </div>

          <button
            type="button"
            className="button button--secondary"
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages - 1}
          >
            다음
          </button>

        </div>

      )}

    </div>
  );

}


export default CompanyPage;

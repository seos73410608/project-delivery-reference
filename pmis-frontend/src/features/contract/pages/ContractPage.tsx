import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { useNavigate } from 'react-router-dom';

import { getApiErrorMessage } from '@/api/error';
import { useAuth } from '@/features/auth/context/AuthProvider';

import { getContracts } from '../api/contractApi';

import ContractList from '../components/ContractList';
import ContractSearch from '../components/ContractSearch';

import type {
  ContractSearchFormParams,
} from '../components/ContractSearch';

import type {
  Contract,
  ContractSearchParams,
} from '../types/contract';

import './ContractPage.css';

const DEFAULT_PAGE_SIZE = 10;

const INITIAL_SEARCH_FORM: ContractSearchFormParams = {
  contractCode: '',
  contractName: '',
  contractType: '',
  status: '',
};

const ContractPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // 실제 인증 역할 값은 ROLE_ADMIN 형식이다.
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const requestSequenceRef = useRef(0);

  const [contracts, setContracts] = useState<Contract[]>([]);
  const [searchParams, setSearchParams] =
    useState<ContractSearchFormParams>(
      INITIAL_SEARCH_FORM,
    );

  const [appliedSearchParams, setAppliedSearchParams] =
    useState<ContractSearchParams>({
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchContracts = useCallback(
    async (params: ContractSearchParams) => {
      const requestSequence =
        ++requestSequenceRef.current;

      try {
        setLoading(true);
        setError('');

        const response = await getContracts(params);

        if (
          requestSequence !== requestSequenceRef.current
        ) {
          return;
        }

        setContracts(response.content);
        setPage(response.number);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);
      } catch (err) {
        if (
          requestSequence !== requestSequenceRef.current
        ) {
          return;
        }

        setContracts([]);
        setTotalPages(0);
        setTotalElements(0);

        setError(
          getApiErrorMessage(
            err,
            '계약 목록을 불러오지 못했습니다.',
          ),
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

  useEffect(() => {
    void fetchContracts(appliedSearchParams);

    return () => {
      requestSequenceRef.current += 1;
    };
  }, [fetchContracts, appliedSearchParams]);

  const handleSearch = () => {
    const params: ContractSearchParams = {
      contractCode:
        searchParams.contractCode.trim() || undefined,
      contractName:
        searchParams.contractName.trim() || undefined,
      contractType:
        searchParams.contractType || undefined,
      status: searchParams.status || undefined,
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    };

    setAppliedSearchParams(params);
  };

  const handleReset = () => {
    setSearchParams(INITIAL_SEARCH_FORM);
    setAppliedSearchParams({
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 0 || nextPage >= totalPages) {
      return;
    }

    setAppliedSearchParams((previous) => ({
      ...previous,
      page: nextPage,
      size: DEFAULT_PAGE_SIZE,
    }));
  };

  const handleSelect = (contract: Contract) => {
    navigate(`/contract/${contract.id}/detail`);
  };

  const handleCreate = () => {
    navigate('/contract/create');
  };

  return (
    <main className="contract-page">
      <header className="contract-page__header">
        <div>
          <div className="contract-page__eyebrow">
            ENTERPRISE MASTER DATA
          </div>

          <h1>계약 관리</h1>

          <p>계약 정보를 조회하고 관리합니다.</p>
        </div>

        <div className="contract-page__header-actions">
          <div className="contract-page__summary">
            <span>전체 계약</span>
            <strong>{totalElements}</strong>
            <span>건</span>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={handleCreate}
            >
              계약 등록
            </button>
          )}
        </div>
      </header>

      <section className="contract-page__search">
        <ContractSearch
          searchParams={searchParams}
          onSearchParamsChange={setSearchParams}
          onSearch={handleSearch}
          onReset={handleReset}
        />
      </section>

      {error && (
        <div
          className="contract-page__error"
          role="alert"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => void fetchContracts(appliedSearchParams)}
          >
            다시 시도
          </button>
        </div>
      )}

      <section className="contract-page__content">
        <div className="contract-page__content-header">
          <div>
            <h2>계약 목록</h2>
            <p>등록된 계약 정보를 조회할 수 있습니다.</p>
          </div>

          <div className="contract-page__content-count">
            총 <strong>{totalElements}</strong>건
          </div>
        </div>

        {loading ? (
          <div className="contract-page__message">
            계약 목록을 불러오는 중입니다.
          </div>
        ) : !error ? (
          <ContractList
            contracts={contracts}
            onSelect={handleSelect}
          />
        ) : null}
      </section>

      {!loading && !error && totalPages > 0 && (
        <div className="contract-page__pagination">
          <button
            type="button"
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 0}
          >
            이전
          </button>

          <div className="contract-page__pagination-info">
            <strong>{page + 1}</strong>
            <span>/</span>
            <span>{totalPages}</span>
          </div>

          <button
            type="button"
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages - 1}
          >
            다음
          </button>
        </div>
      )}
    </main>
  );
};

export default ContractPage;
import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  useNavigate,
  useParams,
} from 'react-router-dom';

import { useAuth } from '@/features/auth/context/AuthProvider';
import { getApiErrorMessage } from '@/api/error';

import { getContract } from '../api/contractApi';

import {
  getContractParties,
} from '@/features/contract-party/api/contractPartyApi';

import ContractPartyList from '@/features/contract-party/components/ContractPartyList';
import ContractPartyForm from '@/features/contract-party/components/ContractPartyForm';

import type {
  Contract,
} from '../types/contract';

import type {
  ContractParty,
} from '@/features/contract-party/types/contractParty';

import {
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
} from '../types/contractLabels';

import './ContractDetailPage.css';

function ContractDetailPage() {
  const navigate = useNavigate();

  const { contractId } = useParams();

  const { user } = useAuth();

  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [contract, setContract] =
    useState<Contract | null>(null);

  const [parties, setParties] =
    useState<ContractParty[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [showPartyForm, setShowPartyForm] =
    useState(false);

  /**
   * 계약 상세 및 당사자 목록 조회
   */
  const fetchContract = useCallback(async () => {
    if (
      !contractId ||
      !/^[1-9]\d*$/.test(contractId)
    ) {
      setError('올바르지 않은 계약 ID입니다.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const id = Number(contractId);

      const [contractResponse, partyResponse] =
        await Promise.all([
          getContract(id),
          getContractParties(id),
        ]);

      setContract(contractResponse);
      setParties(partyResponse);
    } catch (err) {
      console.error('계약 상세 조회 실패:', err);

      setError(
        getApiErrorMessage(
          err,
          '계약 정보를 불러오지 못했습니다.',
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [contractId]);

  useEffect(() => {
    fetchContract();
  }, [fetchContract]);

  /**
   * 계약 당사자 등록 완료
   */
  const handlePartyCreated = async () => {
    setShowPartyForm(false);
    await fetchContract();
  };

  if (loading) {
    return (
      <div className="page">
        <div className="state state--loading">
          계약 정보를 불러오는 중입니다.
        </div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="page">
        <div
          className="state state--error"
          role="alert"
        >
          {error ?? '계약 정보를 찾을 수 없습니다.'}
        </div>

        <button
          type="button"
          className="button button--secondary"
          onClick={() => navigate('/contract')}
        >
          목록으로
        </button>
      </div>
    );
  }

  const formatAmount = (
    amount: number | null,
    currencyCode: string,
  ) => {
    if (amount === null) {
      return '-';
    }

    return `${amount.toLocaleString()} ${currencyCode}`;
  };

  return (
    <div className="page contract-detail-page">

      {/* Page Header */}

      <section className="page__header">
        <div className="page__header-content">
          <div className="page__eyebrow">
            ENTERPRISE MASTER DATA
          </div>

          <h1 className="page__title">
            계약 상세
          </h1>

          <p className="page__description">
            계약 기본 정보와 계약 당사자를 확인합니다.
          </p>
        </div>

        <div className="page__header-actions">
          <button
            type="button"
            className="button button--secondary"
            onClick={() => navigate('/contract')}
          >
            목록
          </button>

          {isAdmin && (
            <button
              type="button"
              className="button button--primary"
              onClick={() =>
                navigate(`/contract/${contract.id}/edit`)
              }
            >
              계약 수정
            </button>
          )}
        </div>
      </section>

      {/* Contract Information */}

      <section className="contract-detail-page__section">
        <div className="contract-detail-page__section-header">
          <h2>기본 정보</h2>

          <span
            className={
              `contract-detail-page__status ` +
              `contract-detail-page__status--${contract.status.toLowerCase()}`
            }
          >
            {CONTRACT_STATUS_LABELS[contract.status]}
          </span>
        </div>

        <div className="contract-detail-page__grid">

          <div className="contract-detail-page__field">
            <span>계약 코드</span>
            <strong>{contract.contractCode}</strong>
          </div>

          <div className="contract-detail-page__field">
            <span>계약명</span>
            <strong>{contract.contractName}</strong>
          </div>

          <div className="contract-detail-page__field">
            <span>계약 유형</span>
            <strong>
              {CONTRACT_TYPE_LABELS[contract.contractType]}
            </strong>
          </div>

          <div className="contract-detail-page__field">
            <span>통화</span>
            <strong>{contract.currencyCode}</strong>
          </div>

          <div className="contract-detail-page__field">
            <span>계약 금액</span>
            <strong>
              {formatAmount(
                contract.contractAmount,
                contract.currencyCode,
              )}
            </strong>
          </div>

          <div className="contract-detail-page__field">
            <span>체결일</span>
            <strong>{contract.signedDate || '-'}</strong>
          </div>

          <div className="contract-detail-page__field">
            <span>계약 시작일</span>
            <strong>{contract.startDate}</strong>
          </div>

          <div className="contract-detail-page__field">
            <span>계약 종료일</span>
            <strong>{contract.endDate}</strong>
          </div>

          <div className="contract-detail-page__field contract-detail-page__field--full">
            <span>설명</span>
            <p>{contract.description || '-'}</p>
          </div>

          <div className="contract-detail-page__field">
            <span>등록일</span>
            <strong>
              {contract.createdAt
                ? new Date(contract.createdAt).toLocaleString()
                : '-'}
            </strong>
          </div>

          <div className="contract-detail-page__field">
            <span>최종 수정일</span>
            <strong>
              {contract.updatedAt
                ? new Date(contract.updatedAt).toLocaleString()
                : '-'}
            </strong>
          </div>

        </div>
      </section>

      {/* Contract Parties */}

      <section className="contract-detail-page__section">
        <div className="contract-detail-page__section-header">
          <div>
            <h2>계약 당사자</h2>
            <p>
              계약에 참여하는 회사와 조직 및 적용 기간을 확인합니다.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              className={
                showPartyForm
                  ? 'button button--secondary'
                  : 'button button--primary'
              }
              onClick={() =>
                setShowPartyForm((previous) => !previous)
              }
            >
              {showPartyForm
                ? '등록 취소'
                : '당사자 등록'}
            </button>
          )}
        </div>

        {showPartyForm && isAdmin && (
          <ContractPartyForm
            contractId={contract.id}
            onCreated={handlePartyCreated}
            onCancel={() => setShowPartyForm(false)}
          />
        )}

        <ContractPartyList
          contractId={contract.id}
          parties={parties}
          isAdmin={isAdmin}
          onRefresh={fetchContract}
        />
      </section>
    </div>
  );
}

export default ContractDetailPage;
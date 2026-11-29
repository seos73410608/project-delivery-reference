import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  useNavigate,
  useParams,
} from 'react-router-dom';

import { getApiErrorMessage } from '@/api/error';
import { useAuth } from '@/features/auth/context/AuthProvider';

import {
  createContract,
  getContract,
  updateContract,
} from '../api/contractApi';

import ContractForm from '../components/ContractForm';

import type {
  Contract,
  ContractCreateRequest,
  ContractUpdateRequest,
} from '../types/contract';

import './ContractFormPage.css';

function ContractFormPage() {
  const navigate = useNavigate();
  const { contractId } = useParams();
  const { user } = useAuth();

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isEditMode = Boolean(contractId);

  const [contract, setContract] = useState<Contract | undefined>();
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContract = useCallback(async () => {
    if (!contractId) {
      return;
    }

    if (!/^[1-9]\d*$/.test(contractId)) {
      setError('올바르지 않은 계약 ID입니다.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await getContract(Number(contractId));
      setContract(result);
    } catch (err) {
      console.error('계약 정보 조회 실패:', err);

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
    if (isEditMode) {
      fetchContract();
    }
  }, [fetchContract, isEditMode]);

  const handleCancel = () => {
    if (isEditMode && contractId) {
      navigate(`/contract/${contractId}/detail`);
      return;
    }

    navigate('/contract');
  };

  const handleSubmit = async (
    request: ContractCreateRequest | ContractUpdateRequest,
  ) => {
    if (submitting) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      if (isEditMode && contractId) {
        await updateContract(
          Number(contractId),
          request as ContractUpdateRequest,
        );

        navigate(`/contract/${contractId}/detail`);
      } else {
        const createdContract = await createContract(
          request as ContractCreateRequest,
        );

        navigate(`/contract/${createdContract.id}/detail`);
      }
    } catch (err) {
      console.error('계약 저장 실패:', err);

      setError(
        getApiErrorMessage(
          err,
          isEditMode
            ? '계약 정보 수정에 실패했습니다.'
            : '계약 등록에 실패했습니다.',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="page">
        <div className="state state--error">
          계약 등록 및 수정 권한이 없습니다.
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

  if (loading) {
    return (
      <div className="page">
        <div className="state state--loading">
          계약 정보를 불러오는 중입니다.
        </div>
      </div>
    );
  }

  if (error && isEditMode && !contract) {
    return (
      <div className="page">
        <div
          className="state state--error"
          role="alert"
        >
          {error}
        </div>

        <button
          type="button"
          className="button button--secondary"
          onClick={handleCancel}
        >
          돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="page contract-form-page">
      <section className="page__header">
        <div className="page__header-content">
          <div className="page__eyebrow">
            ENTERPRISE MASTER DATA
          </div>

          <h1 className="page__title">
            {isEditMode ? '계약 수정' : '계약 등록'}
          </h1>

          <p className="page__description">
            {isEditMode
              ? '계약 정보를 수정합니다.'
              : '새로운 계약을 등록합니다.'}
          </p>
        </div>
      </section>

      <ContractForm
        mode={isEditMode ? 'edit' : 'create'}
        initialData={contract}
        loading={submitting}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />

      {error && (
        <div
          className="contract-form-page__error"
          role="alert"
        >
          {error}
        </div>
      )}
    </div>
  );
}

export default ContractFormPage;
import {
  useEffect,
  useState,
} from 'react';

import { getApiErrorMessage } from '@/api/error';

import { getCompanies } from '@/features/company/api/companyApi';
import { getOrganizations } from '@/features/organization/api/organizationApi';

import { createContractParty } from '../api/contractPartyApi';

import type {
  Company,
} from '@/features/company/types/company';

import type {
  Organization,
} from '@/features/organization/types/organization';

import type {
  ContractPartyRole,
  CreateContractPartyRequest,
} from '../types/contractParty';

import {
  CONTRACT_PARTY_ROLE_LABELS,
} from '../types/contractParty';

import './ContractPartyForm.css';

interface ContractPartyFormProps {
  contractId: number;
  onCreated: () => Promise<void>;
  onCancel: () => void;
}

function ContractPartyForm({
  contractId,
  onCreated,
  onCancel,
}: ContractPartyFormProps) {
  const [companies, setCompanies] =
    useState<Company[]>([]);

  const [organizations, setOrganizations] =
    useState<Organization[]>([]);

  const [companyId, setCompanyId] = useState('');

  const [organizationId, setOrganizationId] =
    useState('');

  const [partyRole, setPartyRole] =
    useState<ContractPartyRole>('CONTRACTOR');

  const [primary, setPrimary] = useState(false);

  const [effectiveFrom, setEffectiveFrom] =
    useState('');

  const [description, setDescription] =
    useState('');

  const [loadingCompanies, setLoadingCompanies] =
    useState(true);

  const [loadingOrganizations, setLoadingOrganizations] =
    useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  /**
   * 활성 회사 목록 조회
   */
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoadingCompanies(true);

        const response = await getCompanies({
          status: 'ACTIVE',
          page: 0,
          size: 100,
        });

        setCompanies(response.content);
      } catch (err) {
        setError(
          getApiErrorMessage(
            err,
            '회사 목록을 불러오지 못했습니다.',
          ),
        );
      } finally {
        setLoadingCompanies(false);
      }
    };

    fetchCompanies();
  }, []);

  /**
   * 선택한 회사의 활성 조직 목록 조회
   */
  useEffect(() => {
    if (!companyId) {
      setOrganizations([]);
      setOrganizationId('');
      return;
    }

    const fetchOrganizations = async () => {
      try {
        setLoadingOrganizations(true);
        setOrganizationId('');

        const response = await getOrganizations(
          Number(companyId),
        );

        setOrganizations(
          response.filter(
            (organization) =>
              organization.status === 'ACTIVE',
          ),
        );
      } catch (err) {
        setOrganizations([]);

        setError(
          getApiErrorMessage(
            err,
            '조직 목록을 불러오지 못했습니다.',
          ),
        );
      } finally {
        setLoadingOrganizations(false);
      }
    };

    fetchOrganizations();
  }, [companyId]);

  /**
   * 계약 당사자 등록
   */
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!companyId) {
      setError('회사를 선택해 주세요.');
      return;
    }

    if (!effectiveFrom) {
      setError('적용 시작일을 입력해 주세요.');
      return;
    }

    const request: CreateContractPartyRequest = {
      companyId: Number(companyId),
      partyRole,
      primary,
      effectiveFrom,
      ...(organizationId
        ? { organizationId: Number(organizationId) }
        : {}),
      ...(description.trim()
        ? { description: description.trim() }
        : {}),
    };

    try {
      setSubmitting(true);
      setError(null);

      await createContractParty(
        contractId,
        request,
      );

      await onCreated();
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          '계약 당사자 등록에 실패했습니다.',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      className="contract-party-form"
      onSubmit={handleSubmit}
    >
      <div className="contract-party-form__header">
        <h3>계약 당사자 등록</h3>
      </div>

      {error && (
        <div
          className="contract-party-form__error"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="contract-party-form__grid">

        <div className="contract-party-form__field">
          <label htmlFor="contract-party-company">
            회사 <span>*</span>
          </label>

          <select
            id="contract-party-company"
            value={companyId}
            onChange={(event) =>
              setCompanyId(event.target.value)
            }
            disabled={loadingCompanies || submitting}
            required
          >
            <option value="">
              {loadingCompanies
                ? '회사 목록 불러오는 중...'
                : '회사를 선택하세요'}
            </option>

            {companies.map((company) => (
              <option
                key={company.id}
                value={company.id}
              >
                {company.companyCode} - {company.companyName}
              </option>
            ))}
          </select>
        </div>

        <div className="contract-party-form__field">
          <label htmlFor="contract-party-organization">
            조직
          </label>

          <select
            id="contract-party-organization"
            value={organizationId}
            onChange={(event) =>
              setOrganizationId(event.target.value)
            }
            disabled={
              !companyId ||
              loadingOrganizations ||
              submitting
            }
          >
            <option value="">
              {loadingOrganizations
                ? '조직 목록 불러오는 중...'
                : '조직 선택 안 함'}
            </option>

            {organizations.map((organization) => (
              <option
                key={organization.id}
                value={organization.id}
              >
                {organization.organizationCode} -{' '}
                {organization.organizationName}
              </option>
            ))}
          </select>
        </div>

        <div className="contract-party-form__field">
          <label htmlFor="contract-party-role">
            당사자 역할 <span>*</span>
          </label>

          <select
            id="contract-party-role"
            value={partyRole}
            onChange={(event) =>
              setPartyRole(
                event.target.value as ContractPartyRole,
              )
            }
            disabled={submitting}
            required
          >
            {Object.entries(
              CONTRACT_PARTY_ROLE_LABELS,
            ).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="contract-party-form__field">
          <label htmlFor="contract-party-effective-from">
            적용 시작일 <span>*</span>
          </label>

          <input
            id="contract-party-effective-from"
            type="date"
            value={effectiveFrom}
            onChange={(event) =>
              setEffectiveFrom(event.target.value)
            }
            disabled={submitting}
            required
          />
        </div>

        <div className="contract-party-form__field contract-party-form__field--checkbox">
          <label>
            <input
              type="checkbox"
              checked={primary}
              onChange={(event) =>
                setPrimary(event.target.checked)
              }
              disabled={submitting}
            />
            주요 당사자로 지정
          </label>
        </div>

        <div className="contract-party-form__field contract-party-form__field--full">
          <label htmlFor="contract-party-description">
            설명
          </label>

          <textarea
            id="contract-party-description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            maxLength={500}
            rows={3}
            disabled={submitting}
            placeholder="계약 당사자에 대한 설명을 입력하세요."
          />

          <span className="contract-party-form__hint">
            {description.length}/500자
          </span>
        </div>

      </div>

      <div className="contract-party-form__actions">
        <button
          type="button"
          className="button button--secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          취소
        </button>

        <button
          type="submit"
          className="button button--primary"
          disabled={
            submitting ||
            loadingCompanies ||
            loadingOrganizations
          }
        >
          {submitting ? '등록 중...' : '당사자 등록'}
        </button>
      </div>
    </form>
  );
}

export default ContractPartyForm;
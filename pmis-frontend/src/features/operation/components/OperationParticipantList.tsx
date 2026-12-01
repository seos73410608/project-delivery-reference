import { useCallback, useEffect, useState } from 'react';

import { getCompanies } from '@/features/company/api/companyApi';
import { getOrganizations } from '@/features/organization/api/organizationApi';

import type { Company } from '@/features/company/types/company';
import type { Organization } from '@/features/organization/types/organization';

import {
  changeOperationParticipantPrimary,
  closeOperationParticipant,
  createOperationParticipant,
  getAllOperationParticipants,
} from '../api/operationApi';

import type {
  OperationParticipantCloseRequest,
  OperationParticipantCreateRequest,
  OperationParticipantResponse,
  OperationParticipantRole,
} from '../types/operation';

import './OperationParticipantList.css';

interface OperationParticipantListProps {
  operationId: number;
  isAdmin: boolean;
}

const PARTICIPANT_ROLES: {
  value: OperationParticipantRole;
  label: string;
}[] = [
  { value: 'SERVICE_OWNER', label: '서비스 책임자' },
  { value: 'OPERATOR', label: '운영 담당자' },
  { value: 'SERVICE_PROVIDER', label: '서비스 제공자' },
  { value: 'SUPPORT_PROVIDER', label: '지원 제공자' },
  { value: 'CUSTOMER', label: '고객' },
  { value: 'PARTNER', label: '협력사' },
];

const ROLE_LABELS = Object.fromEntries(
  PARTICIPANT_ROLES.map(({ value, label }) => [value, label]),
) as Record<OperationParticipantRole, string>;

const formatDate = (value: string | null): string => {
  return value ?? '-';
};

const getToday = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const OperationParticipantList = ({
  operationId,
  isAdmin,
}: OperationParticipantListProps) => {
  const [participants, setParticipants] = useState<
    OperationParticipantResponse[]
  >([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);

  const [companyId, setCompanyId] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [role, setRole] = useState<OperationParticipantRole>('OPERATOR');
  const [effectiveFrom, setEffectiveFrom] = useState(getToday());
  const [description, setDescription] = useState('');
  const [primary, setPrimary] = useState(false);

  const [closingParticipantId, setClosingParticipantId] = useState<
    number | null
  >(null);
  const [effectiveTo, setEffectiveTo] = useState(getToday());

  const loadParticipants = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getAllOperationParticipants(operationId);
      setParticipants(result);
    } catch {
      setError('운영 참여자 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [operationId]);

  const loadCompanies = useCallback(async () => {
    if (!isAdmin) {
      return;
    }

    try {
      const result = await getCompanies({
        status: 'ACTIVE',
        page: 0,
        size: 100,
        sort: 'companyName,asc',
      });

      setCompanies(result.content);
    } catch {
      setError('회사 목록을 불러오지 못했습니다.');
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadParticipants();
    void loadCompanies();
  }, [loadParticipants, loadCompanies]);

  useEffect(() => {
    if (!companyId) {
      setOrganizations([]);
      setOrganizationId('');
      return;
    }

    let cancelled = false;

    const loadOrganizationList = async () => {
      try {
        const result = await getOrganizations(Number(companyId));

        if (!cancelled) {
          setOrganizations(
            result.filter((organization) => organization.status === 'ACTIVE'),
          );
        }
      } catch {
        if (!cancelled) {
          setOrganizations([]);
          setError('조직 목록을 불러오지 못했습니다.');
        }
      }
    };

    void loadOrganizationList();

    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const handleCompanyChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setCompanyId(event.target.value);
    setOrganizationId('');
    setOrganizations([]);
  };

  const resetCreateForm = () => {
    setCompanyId('');
    setOrganizationId('');
    setRole('OPERATOR');
    setEffectiveFrom(getToday());
    setDescription('');
    setPrimary(false);
    setOrganizations([]);
    setShowCreateForm(false);
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!companyId) {
      setError('회사를 선택해주세요.');
      return;
    }

    const request: OperationParticipantCreateRequest = {
      companyId: Number(companyId),
      role,
      primary,
      effectiveFrom,
      description: description.trim() || undefined,
      ...(organizationId
        ? { organizationId: Number(organizationId) }
        : {}),
    };

    try {
      setSubmitting(true);
      setError(null);

      await createOperationParticipant(operationId, request);

      resetCreateForm();
      await loadParticipants();
    } catch {
      setError('운영 참여자를 등록하지 못했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrimaryChange = async (
    participant: OperationParticipantResponse,
  ) => {
    const nextPrimary = !participant.primary;

    if (
      !window.confirm(
        nextPrimary
          ? '이 참여자를 주담당자로 변경하시겠습니까?'
          : '이 참여자의 주담당 설정을 해제하시겠습니까?',
      )
    ) {
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      await changeOperationParticipantPrimary(
        operationId,
        participant.id,
        { primary: nextPrimary },
      );

      await loadParticipants();
    } catch {
      setError('주담당 설정을 변경하지 못했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = async (participantId: number) => {
    if (!effectiveTo) {
      setError('종료일을 입력해주세요.');
      return;
    }

    if (!window.confirm('이 운영 참여를 종료하시겠습니까?')) {
      return;
    }

    const request: OperationParticipantCloseRequest = {
      effectiveTo,
    };

    try {
      setSubmitting(true);
      setError(null);

      await closeOperationParticipant(
        operationId,
        participantId,
        request,
      );

      setClosingParticipantId(null);
      await loadParticipants();
    } catch {
      setError('운영 참여를 종료하지 못했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="operation-participant-section">
        <h3>운영 참여자</h3>
        <p>운영 참여자 정보를 불러오는 중입니다.</p>
      </section>
    );
  }

  return (
    <section className="operation-participant-section">
      <div className="operation-participant-header">
        <div>
          <h3>운영 참여자</h3>
          <p>운영 서비스에 참여하는 회사와 조직의 이력입니다.</p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="operation-participant-primary-button"
            onClick={() => {
              setError(null);
              setShowCreateForm((current) => !current);
            }}
            disabled={submitting}
          >
            {showCreateForm ? '등록 취소' : '참여자 등록'}
          </button>
        )}
      </div>

      {error && (
        <div className="operation-participant-error" role="alert">
          {error}
        </div>
      )}

      {isAdmin && showCreateForm && (
        <form
          className="operation-participant-form"
          onSubmit={handleCreate}
        >
          <h4>운영 참여자 등록</h4>

          <div className="operation-participant-form-grid">
            <label>
              회사 <span>*</span>
              <select
                value={companyId}
                onChange={handleCompanyChange}
                required
              >
                <option value="">회사를 선택하세요</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.companyName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              조직
              <select
                value={organizationId}
                onChange={(event) => setOrganizationId(event.target.value)}
                disabled={!companyId}
              >
                <option value="">조직 미지정</option>
                {organizations.map((organization) => (
                  <option
                    key={organization.id}
                    value={organization.id}
                  >
                    {organization.organizationName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              참여 역할 <span>*</span>
              <select
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as OperationParticipantRole)
                }
                required
              >
                {PARTICIPANT_ROLES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              참여 시작일 <span>*</span>
              <input
                type="date"
                value={effectiveFrom}
                onChange={(event) => setEffectiveFrom(event.target.value)}
                required
              />
            </label>

            <label className="operation-participant-description">
              설명
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={500}
                rows={3}
                placeholder="참여 내용 또는 역할 설명"
              />
            </label>

            <label className="operation-participant-checkbox">
              <input
                type="checkbox"
                checked={primary}
                onChange={(event) => setPrimary(event.target.checked)}
              />
              주담당자로 지정
            </label>
          </div>

          <div className="operation-participant-form-actions">
            <button
              type="button"
              className="operation-participant-secondary-button"
              onClick={resetCreateForm}
              disabled={submitting}
            >
              취소
            </button>
            <button
              type="submit"
              className="operation-participant-primary-button"
              disabled={submitting}
            >
              {submitting ? '등록 중...' : '등록'}
            </button>
          </div>
        </form>
      )}

      {participants.length === 0 ? (
        <div className="operation-participant-empty">
          등록된 운영 참여자가 없습니다.
        </div>
      ) : (
        <div className="operation-participant-list">
          {participants.map((participant) => (
            <article
              className="operation-participant-card"
              key={participant.id}
            >
              <div className="operation-participant-card-header">
                <div>
                  <div className="operation-participant-company">
                    {participant.company.companyName}
                    {participant.primary && (
                      <span className="operation-participant-primary-badge">
                        주담당
                      </span>
                    )}
                  </div>

                  <div className="operation-participant-organization">
                    {participant.organization?.organizationName ?? '조직 미지정'}
                  </div>
                </div>

                <span className="operation-participant-role">
                  {ROLE_LABELS[participant.role] ?? participant.role}
                </span>
              </div>

              <div className="operation-participant-meta">
                <span>
                  참여 기간: {formatDate(participant.effectiveFrom)}
                  {' ~ '}
                  {formatDate(participant.effectiveTo)}
                </span>
                {participant.description && (
                  <span>{participant.description}</span>
                )}
              </div>

              {isAdmin && (
                <div className="operation-participant-actions">
                  <button
                    type="button"
                    className="operation-participant-secondary-button"
                    onClick={() => void handlePrimaryChange(participant)}
                    disabled={submitting || participant.effectiveTo !== null}
                  >
                    {participant.primary ? '주담당 해제' : '주담당 지정'}
                  </button>

                  {participant.effectiveTo === null && (
                    <button
                      type="button"
                      className="operation-participant-danger-button"
                      onClick={() => {
                        setClosingParticipantId(
                          closingParticipantId === participant.id
                            ? null
                            : participant.id,
                        );
                        setEffectiveTo(getToday());
                      }}
                      disabled={submitting}
                    >
                      참여 종료
                    </button>
                  )}
                </div>
              )}

              {isAdmin && closingParticipantId === participant.id && (
                <div className="operation-participant-close-form">
                  <label>
                    종료일
                    <input
                      type="date"
                      value={effectiveTo}
                      onChange={(event) => setEffectiveTo(event.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className="operation-participant-danger-button"
                    onClick={() => void handleClose(participant.id)}
                    disabled={submitting}
                  >
                    종료 확정
                  </button>
                  <button
                    type="button"
                    className="operation-participant-secondary-button"
                    onClick={() => setClosingParticipantId(null)}
                    disabled={submitting}
                  >
                    취소
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default OperationParticipantList;
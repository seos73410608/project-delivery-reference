import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';

import { useAuth } from '@/features/auth/context/AuthProvider';
import { getApiErrorMessage } from '@/api/error';

import {
  changeOrganizationStatus,
  getOrganization,
} from '../api/organizationApi';

import {
  getOrganizationStatusLabel,
  getOrganizationTypeLabel,
} from '../types/organizationLabels';

import type {
  Organization,
  OrganizationStatus,
} from '../types/organization';

import './OrganizationDetailPage.css';

const OrganizationDetailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { companyId, organizationId } = useParams<{
    companyId: string;
    organizationId: string;
  }>();

  const { user } = useAuth();

  const parsedCompanyId = Number(companyId);
  const parsedOrganizationId = Number(organizationId);

  const returnPath =
    typeof location.state?.from === 'string'
      ? location.state.from
      : `/company/${parsedCompanyId}/organizations`;

  const [organization, setOrganization] =
    useState<Organization | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [changingStatus, setChangingStatus] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  const loadOrganization = useCallback(async () => {
    if (
      !Number.isInteger(parsedCompanyId) ||
      parsedCompanyId <= 0 ||
      !Number.isInteger(parsedOrganizationId) ||
      parsedOrganizationId <= 0
    ) {
      setError('올바르지 않은 회사 또는 조직 ID입니다.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await getOrganization(
        parsedCompanyId,
        parsedOrganizationId,
      );

      setOrganization(result);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          '조직 정보를 불러오지 못했습니다.',
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [parsedCompanyId, parsedOrganizationId]);

  useEffect(() => {
    void loadOrganization();
  }, [loadOrganization]);

  const handleEdit = () => {
    navigate(
      `/company/${parsedCompanyId}/organization/${parsedOrganizationId}/edit`,
      {
        state: {
          from: returnPath,
        },
      },
    );
  };

  const handleBack = () => {
    navigate(returnPath);
  };

  const handleStatusChange = async (
    status: OrganizationStatus,
  ) => {
    if (!organization || !isAdmin || changingStatus) {
      return;
    }

    const actionLabel =
      status === 'ACTIVE' ? '활성화' : '비활성화';

    const confirmed = window.confirm(
      `조직을 ${actionLabel}하시겠습니까?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setChangingStatus(true);
      setActionError('');

      const result = await changeOrganizationStatus(
        parsedCompanyId,
        parsedOrganizationId,
        status,
      );

      setOrganization(result);
    } catch (err) {
      setActionError(
        getApiErrorMessage(
          err,
          '조직 상태 변경에 실패했습니다.',
        ),
      );
    } finally {
      setChangingStatus(false);
    }
  };

  if (loading) {
    return (
      <main className="organization-detail-page">
        조직 정보를 불러오는 중입니다.
      </main>
    );
  }

  if (error || !organization) {
    return (
      <main className="organization-detail-page">
        <div
          className="organization-detail-page__error"
          role="alert"
        >
          {error || '조직 정보를 찾을 수 없습니다.'}
        </div>

        <button type="button" onClick={handleBack}>
          목록으로
        </button>
      </main>
    );
  }

  return (
    <main className="organization-detail-page">
      <header className="organization-detail-page__header">
        <div>
          <h1>조직 상세</h1>
          <p>
            {organization.organizationName}의 상세 정보입니다.
          </p>
        </div>

        <div className="organization-detail-page__actions">
          <button type="button" onClick={handleBack}>
            목록
          </button>

          {isAdmin && (
            <>
              <button type="button" onClick={handleEdit}>
                수정
              </button>

              {organization.status === 'ACTIVE' ? (
                <button
                  type="button"
                  onClick={() =>
                    void handleStatusChange('INACTIVE')
                  }
                  disabled={changingStatus}
                >
                  비활성화
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    void handleStatusChange('ACTIVE')
                  }
                  disabled={changingStatus}
                >
                  활성화
                </button>
              )}
            </>
          )}
        </div>
      </header>

      {actionError && (
        <div
          className="organization-detail-page__error"
          role="alert"
        >
          {actionError}
        </div>
      )}

      <section className="organization-detail-card">
        <h2>기본 정보</h2>

        <dl className="organization-detail-grid">
          <div>
            <dt>회사명</dt>
            <dd>{organization.companyName}</dd>
          </div>

          <div>
            <dt>회사 코드</dt>
            <dd>{organization.companyCode}</dd>
          </div>

          <div>
            <dt>조직 코드</dt>
            <dd>{organization.organizationCode}</dd>
          </div>

          <div>
            <dt>조직명</dt>
            <dd>{organization.organizationName}</dd>
          </div>

          <div>
            <dt>조직 유형</dt>
            <dd>
              {getOrganizationTypeLabel(
                organization.organizationType,
              )}
            </dd>
          </div>

          <div>
            <dt>상태</dt>
            <dd>
              <span
                className={`organization-status organization-status--${organization.status.toLowerCase()}`}
              >
                {getOrganizationStatusLabel(
                  organization.status,
                )}
              </span>
            </dd>
          </div>

          <div>
            <dt>상위 조직</dt>
            <dd>
              {organization.parentOrganizationName ?? '-'}
            </dd>
          </div>

          <div>
            <dt>조직 책임자</dt>
            <dd>{organization.managerName ?? '-'}</dd>
          </div>

          <div>
            <dt>적용 시작일</dt>
            <dd>{organization.effectiveFrom ?? '-'}</dd>
          </div>

          <div>
            <dt>적용 종료일</dt>
            <dd>{organization.effectiveTo ?? '-'}</dd>
          </div>

          <div className="organization-detail-grid__full">
            <dt>설명</dt>
            <dd>
              {organization.description || '-'}
            </dd>
          </div>

          <div>
            <dt>등록일</dt>
            <dd>
              {new Date(
                organization.createdAt,
              ).toLocaleString('ko-KR')}
            </dd>
          </div>

          <div>
            <dt>최종 수정일</dt>
            <dd>
              {new Date(
                organization.updatedAt,
              ).toLocaleString('ko-KR')}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
};

export default OrganizationDetailPage;
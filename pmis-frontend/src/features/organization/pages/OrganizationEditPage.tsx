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

import { getApiErrorMessage } from '@/api/error';

import {
  getOrganization,
  getOrganizations,
  updateOrganization,
} from '../api/organizationApi';

import OrganizationForm from '../components/OrganizationForm';

import type {
  Organization,
  OrganizationCreateRequest,
  OrganizationUpdateRequest,
} from '../types/organization';

import './OrganizationPage.css';

export default function OrganizationEditPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    companyId: companyIdParam,
    organizationId: organizationIdParam,
  } = useParams();

  const companyId = Number(companyIdParam);
  const organizationId = Number(organizationIdParam);

  const returnPath =
    typeof location.state?.from === 'string'
      ? location.state.from
      : `/company/${companyId}/organizations`;

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (
      !Number.isInteger(companyId) ||
      companyId <= 0 ||
      !Number.isInteger(organizationId) ||
      organizationId <= 0
    ) {
      setError('올바르지 않은 회사 또는 조직 정보입니다.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const [organizationResult, organizationsResult] = await Promise.all([
        getOrganization(companyId, organizationId),
        getOrganizations(companyId),
      ]);

      setOrganization(organizationResult);
      setOrganizations(organizationsResult);
    } catch (err) {
      setError(getApiErrorMessage(err, '조직 정보를 불러오지 못했습니다.'));
    } finally {
      setLoading(false);
    }
  }, [companyId, organizationId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (
    request: OrganizationCreateRequest | OrganizationUpdateRequest,
  ) => {
    if ('organizationCode' in request) {
      setError('조직 수정 요청 정보가 올바르지 않습니다.');
      return;
    }

    const updateRequest: OrganizationUpdateRequest = request;

    try {
      setSubmitting(true);
      setError('');

      await updateOrganization(
        companyId,
        organizationId,
        updateRequest,
      );

      navigate(
        `/company/${companyId}/organization/${organizationId}`,
        {
          state: {
            from: returnPath,
          },
        },
      );
    } catch (err) {
      setError(getApiErrorMessage(err, '조직 수정에 실패했습니다.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(
      `/company/${companyId}/organization/${organizationId}`,
      {
        state: {
          from: returnPath,
        },
      },
    );
  };

  if (loading) {
    return (
      <div className="organization-page">
        <p>조직 정보를 불러오는 중입니다...</p>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="organization-page">
        <h1>조직 수정</h1>
        <div className="organization-page__error" role="alert">
          {error || '조직 정보를 찾을 수 없습니다.'}
        </div>
        <button type="button" onClick={handleCancel}>
          돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="organization-page">
      <div className="organization-page__header">
        <div>
          <h1>조직 수정</h1>
          <p>
            {organization.organizationName} 조직 정보를 수정합니다.
          </p>
        </div>
      </div>

      {error && (
        <div className="organization-page__error" role="alert">
          {error}
        </div>
      )}

      <OrganizationForm
        mode="edit"
        initialData={organization}
        organizations={organizations}
        loading={submitting}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </div>
  );
}
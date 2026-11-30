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
  createOrganization,
  getOrganizations,
} from '../api/organizationApi';

import OrganizationForm from '../components/OrganizationForm';

import type {
  Organization,
  OrganizationCreateRequest,
  OrganizationUpdateRequest,
} from '../types/organization';

import './OrganizationPage.css';

export default function OrganizationCreatePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { companyId: companyIdParam } = useParams();

  const companyId = Number(companyIdParam);

  const returnPath =
    typeof location.state?.from === 'string'
      ? location.state.from
      : `/company/${companyId}/organizations`;

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadOrganizations = useCallback(async () => {
    if (!Number.isInteger(companyId) || companyId <= 0) {
      setError('올바르지 않은 회사 정보입니다.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await getOrganizations(companyId);
      setOrganizations(result);
    } catch (err) {
      setError(getApiErrorMessage(err, '조직 목록을 불러오지 못했습니다.'));
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    void loadOrganizations();
  }, [loadOrganizations]);

  const handleSubmit = async (
    request: OrganizationCreateRequest | OrganizationUpdateRequest,
  ) => {
    if (!('organizationCode' in request)) {
      setError('조직 등록 요청 정보가 올바르지 않습니다.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const created = await createOrganization(companyId, request);

      navigate(
        `/company/${companyId}/organization/${created.id}`,
        {
          state: {
            from: returnPath,
          },
        },
      );
    } catch (err) {
      setError(getApiErrorMessage(err, '조직 등록에 실패했습니다.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(returnPath);
  };

  if (loading) {
    return (
      <div className="organization-page">
        <p>조직 정보를 불러오는 중입니다...</p>
      </div>
    );
  }

  return (
    <div className="organization-page">
      <div className="organization-page__header">
        <div>
          <h1>조직 등록</h1>
          <p>회사에 새로운 조직을 등록합니다.</p>
        </div>
      </div>

      {error && (
        <div className="organization-page__error" role="alert">
          {error}
        </div>
      )}

      <OrganizationForm
        mode="create"
        organizations={organizations}
        loading={submitting}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </div>
  );
}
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

import {
  changeCompanyStatus,
  getCompany,
  getCompanyRoleAssignments,
} from '../api/companyApi';

import type {
  Company,
  CompanyRoleAssignment,
  CompanyStatus,
} from '../types/company';


function CompanyDetailPage() {

  const navigate = useNavigate();

  const { companyId } = useParams();

  const { user } = useAuth();

  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [company, setCompany] =
    useState<Company | null>(null);

  const [roleAssignments, setRoleAssignments] =
    useState<CompanyRoleAssignment[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [statusUpdating, setStatusUpdating] =
    useState(false);


  /**
   * 회사 상세 및 역할 배정 이력 조회
   */
  const fetchCompany = useCallback(async () => {

    if (
      !companyId ||
      !/^[1-9]\d*$/.test(companyId)
    ) {
      setError('올바르지 않은 회사 ID입니다.');
      setLoading(false);
      return;
    }

    try {

      setLoading(true);
      setError(null);

      const id = Number(companyId);

      const [companyResponse, roleResponse] =
        await Promise.all([
          getCompany(id),
          getCompanyRoleAssignments(id),
        ]);

      setCompany(companyResponse);
      setRoleAssignments(roleResponse);

    } catch (err) {

      console.error('회사 상세 조회 실패:', err);

      setError(
        getApiErrorMessage(
          err,
          '회사 정보를 불러오지 못했습니다.',
        ),
      );

    } finally {

      setLoading(false);

    }

  }, [companyId]);


  useEffect(() => {

    fetchCompany();

  }, [fetchCompany]);


  /**
   * 회사 상태 변경
   */
  const handleStatusChange = async (
    nextStatus: CompanyStatus,
  ) => {

    if (!company || statusUpdating) {
      return;
    }

    const statusLabel =
      nextStatus === 'ACTIVE'
        ? '활성'
        : '비활성';

    const confirmed = window.confirm(
      `회사를 ${statusLabel} 상태로 변경하시겠습니까?`,
    );

    if (!confirmed) {
      return;
    }

    try {

      setStatusUpdating(true);

      await changeCompanyStatus(
        company.id,
        nextStatus,
      );

      await fetchCompany();

    } catch (err) {

      console.error('회사 상태 변경 실패:', err);

      window.alert(
        getApiErrorMessage(
          err,
          '회사 상태 변경에 실패했습니다.',
        ),
      );

    } finally {

      setStatusUpdating(false);

    }

  };


  if (loading) {

    return (
      <div className="page">

        <div className="state state--loading">
          회사 정보를 불러오는 중입니다.
        </div>

      </div>
    );

  }


  if (error || !company) {

    return (
      <div className="page">

        <div
          className="state state--error"
          role="alert"
        >
          {error ?? '회사 정보를 찾을 수 없습니다.'}
        </div>

        <button
          type="button"
          className="button button--secondary"
          onClick={() => navigate('/company')}
        >
          목록으로
        </button>

      </div>
    );

  }


  return (

    <div className="page company-detail-page">

      {/* Page Header */}

      <section className="page__header">

        <div className="page__header-content">

          <div className="page__eyebrow">
            ENTERPRISE MASTER DATA
          </div>

          <h1 className="page__title">
            회사 상세
          </h1>

          <p className="page__description">
            회사 정보와 역할 배정 이력을 확인합니다.
          </p>

        </div>

        <div className="page__header-actions">

          <button
            type="button"
            className="button button--secondary"
            onClick={() => navigate('/company')}
          >
            목록
          </button>

          {isAdmin && (

            <button
              type="button"
              className="button button--primary"
              onClick={() =>
                navigate(`/company/${company.id}/edit`)
              }
            >
              회사 수정
            </button>

          )}

        </div>

      </section>


      {/* Company Information */}

      <section className="company-detail-page__section">

        <div className="company-detail-page__section-header">

          <h2>
            기본 정보
          </h2>

          <span
            className={
              company.status === 'ACTIVE'
                ? 'company-detail-page__status company-detail-page__status--active'
                : 'company-detail-page__status company-detail-page__status--inactive'
            }
          >
            {company.status === 'ACTIVE' ? '활성' : '비활성'}
          </span>

        </div>


        <div className="company-detail-page__grid">

          <div className="company-detail-page__field">

            <span>회사 코드</span>

            <strong>
              {company.companyCode}
            </strong>

          </div>


          <div className="company-detail-page__field">

            <span>회사명</span>

            <strong>
              {company.companyName}
            </strong>

          </div>


          <div className="company-detail-page__field">

            <span>법인명</span>

            <strong>
              {company.legalName || '-'}
            </strong>

          </div>


          <div className="company-detail-page__field">

            <span>사업자등록번호</span>

            <strong>
              {company.businessRegistrationNumber || '-'}
            </strong>

          </div>


          <div className="company-detail-page__field">

            <span>국가 코드</span>

            <strong>
              {company.countryCode}
            </strong>

          </div>


          <div className="company-detail-page__field">

            <span>웹사이트</span>

            {company.website ? (

              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
              >
                {company.website}
              </a>

            ) : (

              <strong>-</strong>

            )}

          </div>


          <div className="company-detail-page__field company-detail-page__field--full">

            <span>설명</span>

            <p>
              {company.description || '-'}
            </p>

          </div>


          <div className="company-detail-page__field">

            <span>등록일</span>

            <strong>
              {company.createdAt
                ? new Date(company.createdAt).toLocaleString()
                : '-'}
            </strong>

          </div>


          <div className="company-detail-page__field">

            <span>최종 수정일</span>

            <strong>
              {company.updatedAt
                ? new Date(company.updatedAt).toLocaleString()
                : '-'}
            </strong>

          </div>

        </div>

      </section>


      {/* Company Status Management */}

      {isAdmin && (

        <section className="company-detail-page__section">

          <div className="company-detail-page__section-header">

            <h2>
              회사 상태 관리
            </h2>

          </div>

          <div className="company-detail-page__status-actions">

            <p>
              회사의 활성 또는 비활성 상태를 변경할 수 있습니다.
            </p>

            {company.status === 'ACTIVE' ? (

              <button
                type="button"
                className="button button--danger"
                disabled={statusUpdating}
                onClick={() =>
                  handleStatusChange('INACTIVE')
                }
              >
                {statusUpdating ? '변경 중...' : '회사 비활성화'}
              </button>

            ) : (

              <button
                type="button"
                className="button button--primary"
                disabled={statusUpdating}
                onClick={() =>
                  handleStatusChange('ACTIVE')
                }
              >
                {statusUpdating ? '변경 중...' : '회사 활성화'}
              </button>

            )}

          </div>

        </section>

      )}


      {/* Company Role Assignments */}

      <section className="company-detail-page__section">

        <div className="company-detail-page__section-header">

          <div>

            <h2>
              회사 역할 이력
            </h2>

            <p>
              회사에 부여된 역할과 적용 기간을 확인합니다.
            </p>

          </div>

          {isAdmin && (

            <button
              type="button"
              className="button button--primary"
              onClick={() =>
                navigate(`/company/${company.id}/roles`)
              }
            >
              역할 관리
            </button>

          )}

        </div>


        {roleAssignments.length === 0 ? (

          <div className="state state--empty">
            등록된 회사 역할 이력이 없습니다.
          </div>

        ) : (

          <div className="company-detail-page__table-wrapper">

            <table className="company-detail-page__table">

              <thead>

                <tr>
                  <th>역할 코드</th>
                  <th>역할명</th>
                  <th>시작일</th>
                  <th>종료일</th>
                  <th>설명</th>
                  <th>상태</th>
                </tr>

              </thead>

              <tbody>

                {roleAssignments.map((assignment) => (

                  <tr key={assignment.id}>

                    <td>
                      {assignment.roleCode}
                    </td>

                    <td>
                      {assignment.roleName}
                    </td>

                    <td>
                      {assignment.effectiveFrom}
                    </td>

                    <td>
                      {assignment.effectiveTo || '-'}
                    </td>

                    <td>
                      {assignment.description || '-'}
                    </td>

                    <td>

                      <span
                        className={
                          assignment.effectiveTo
                            ? 'company-detail-page__assignment-status company-detail-page__assignment-status--closed'
                            : 'company-detail-page__assignment-status company-detail-page__assignment-status--active'
                        }
                      >
                        {assignment.effectiveTo
                          ? '종료'
                          : '진행 중'}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>

  );

}


export default CompanyDetailPage;
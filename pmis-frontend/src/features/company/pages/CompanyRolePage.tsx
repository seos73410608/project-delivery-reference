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
  closeCompanyRoleAssignment,
  createCompanyRoleAssignment,
  getCompany,
  getCompanyRoleAssignments,
} from '../api/companyApi';

import type {
  Company,
  CompanyRoleAssignment,
} from '../types/company';

import './CompanyRolePage.css';


const COMPANY_ROLES = [
  { code: 'INTERNAL', name: '내부 법인' },
  { code: 'CUSTOMER', name: '고객사' },
  { code: 'SUPPLIER', name: '공급사' },
  { code: 'PARTNER', name: '협력사' },
  { code: 'OPERATOR', name: '운영사' },
];


function CompanyRolePage() {

  const navigate = useNavigate();

  const { companyId } = useParams();

  const { user } = useAuth();

  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [company, setCompany] =
    useState<Company | null>(null);

  const [assignments, setAssignments] =
    useState<CompanyRoleAssignment[]>([]);

  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [roleCode, setRoleCode] =
    useState('CUSTOMER');

  const [effectiveFrom, setEffectiveFrom] =
    useState(new Date().toLocaleDateString('en-CA'));

  const [description, setDescription] =
    useState('');


  /**
   * 회사 및 역할 배정 조회
   */
  const fetchData = useCallback(async () => {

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

      const [companyResponse, assignmentResponse] =
        await Promise.all([
          getCompany(id),
          getCompanyRoleAssignments(id),
        ]);

      setCompany(companyResponse);
      setAssignments(assignmentResponse);

    } catch (err) {

      console.error('회사 역할 정보 조회 실패:', err);

      setError(
        getApiErrorMessage(
          err,
          '회사 역할 정보를 불러오지 못했습니다.',
        ),
      );

    } finally {

      setLoading(false);

    }

  }, [companyId]);


  useEffect(() => {

    fetchData();

  }, [fetchData]);


  /**
   * 역할 배정 생성
   */
  const handleCreate = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {

    event.preventDefault();

    if (!company || submitting) {
      return;
    }

    if (!effectiveFrom) {
      setError('역할 시작일을 입력해 주세요.');
      return;
    }

    try {

      setSubmitting(true);
      setError(null);

      await createCompanyRoleAssignment(
        company.id,
        {
          roleCode,
          effectiveFrom,
          description: description.trim() || undefined,
        },
      );

      setDescription('');

      await fetchData();

    } catch (err) {

      console.error('회사 역할 배정 실패:', err);

      setError(
        getApiErrorMessage(
          err,
          '회사 역할 배정에 실패했습니다.',
        ),
      );

    } finally {

      setSubmitting(false);

    }

  };


  /**
   * 역할 배정 종료
   */
  const handleClose = async (
    assignment: CompanyRoleAssignment,
  ) => {

    if (!company || submitting || assignment.effectiveTo) {
      return;
    }

    const effectiveTo = window.prompt(
      '역할 종료일을 입력하세요. (YYYY-MM-DD)',
      new Date().toLocaleDateString('en-CA'),
    );

    if (effectiveTo === null) {
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveTo)) {
      window.alert('종료일은 YYYY-MM-DD 형식으로 입력해 주세요.');
      return;
    }

    const confirmed = window.confirm(
      `${assignment.roleName} 역할을 ${effectiveTo} 기준으로 종료하시겠습니까?`,
    );

    if (!confirmed) {
      return;
    }

    try {

      setSubmitting(true);
      setError(null);

      await closeCompanyRoleAssignment(
        company.id,
        assignment.id,
        { effectiveTo },
      );

      await fetchData();

    } catch (err) {

      console.error('회사 역할 종료 실패:', err);

      setError(
        getApiErrorMessage(
          err,
          '회사 역할 종료에 실패했습니다.',
        ),
      );

    } finally {

      setSubmitting(false);

    }

  };


  if (loading) {

    return (
      <div className="page">

        <div className="state state--loading">
          회사 역할 정보를 불러오는 중입니다.
        </div>

      </div>
    );

  }


  if (error && !company) {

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
          onClick={() => navigate('/company')}
        >
          회사 목록
        </button>

      </div>
    );

  }


  if (!company) {
    return null;
  }


  return (

    <div className="page company-role-page">

      <section className="page__header">

        <div className="page__header-content">

          <div className="page__eyebrow">
            ENTERPRISE MASTER DATA
          </div>

          <h1 className="page__title">
            회사 역할 관리
          </h1>

          <p className="page__description">
            {company.companyName}의 역할 배정과 적용 기간을 관리합니다.
          </p>

        </div>

        <div className="page__header-actions">

          <button
            type="button"
            className="button button--secondary"
            onClick={() =>
              navigate(`/company/${company.id}/detail`)
            }
          >
            회사 상세
          </button>

        </div>

      </section>


      {/* 회사 정보 */}

      <section className="company-role-page__section">

        <h2>회사 정보</h2>

        <div className="company-role-page__company-info">

          <div>
            <span>회사 코드</span>
            <strong>{company.companyCode}</strong>
          </div>

          <div>
            <span>회사명</span>
            <strong>{company.companyName}</strong>
          </div>

          <div>
            <span>국가 코드</span>
            <strong>{company.countryCode}</strong>
          </div>

          <div>
            <span>상태</span>
            <strong>
              {company.status === 'ACTIVE' ? '활성' : '비활성'}
            </strong>
          </div>

        </div>

      </section>


      {/* 역할 배정 등록 */}

      {isAdmin && (

        <section className="company-role-page__section">

          <h2>역할 배정</h2>

          <form
            className="company-role-page__form"
            onSubmit={handleCreate}
          >

            <div className="company-role-page__form-grid">

              <div className="form__field">

                <label htmlFor="roleCode">
                  역할 *
                </label>

                <select
                  id="roleCode"
                  value={roleCode}
                  onChange={(event) =>
                    setRoleCode(event.target.value)
                  }
                  disabled={submitting}
                  required
                >

                  {COMPANY_ROLES.map((role) => (

                    <option
                      key={role.code}
                      value={role.code}
                    >
                      {role.name} ({role.code})
                    </option>

                  ))}

                </select>

              </div>


              <div className="form__field">

                <label htmlFor="effectiveFrom">
                  적용 시작일 *
                </label>

                <input
                  id="effectiveFrom"
                  type="date"
                  value={effectiveFrom}
                  onChange={(event) =>
                    setEffectiveFrom(event.target.value)
                  }
                  disabled={submitting}
                  required
                />

              </div>


              <div className="form__field company-role-page__description-field">

                <label htmlFor="roleDescription">
                  설명
                </label>

                <input
                  id="roleDescription"
                  type="text"
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  maxLength={500}
                  disabled={submitting}
                  placeholder="역할 배정에 대한 설명"
                />

              </div>

            </div>


            <div className="company-role-page__form-actions">

              <button
                type="submit"
                className="button button--primary"
                disabled={submitting}
              >
                {submitting ? '처리 중...' : '역할 배정'}
              </button>

            </div>

          </form>

        </section>

      )}


      {/* 역할 배정 이력 */}

      <section className="company-role-page__section">

        <div className="company-role-page__section-header">

          <div>

            <h2>역할 배정 이력</h2>

            <p>
              총 {assignments.length}건
            </p>

          </div>

        </div>


        {assignments.length === 0 ? (

          <div className="state state--empty">
            등록된 역할 배정 이력이 없습니다.
          </div>

        ) : (

          <div className="company-role-page__table-wrapper">

            <table className="company-role-page__table">

              <thead>

                <tr>
                  <th>역할 코드</th>
                  <th>역할명</th>
                  <th>적용 시작일</th>
                  <th>적용 종료일</th>
                  <th>설명</th>
                  {isAdmin && <th>관리</th>}
                </tr>

              </thead>

              <tbody>

                {assignments.map((assignment) => (

                  <tr key={assignment.id}>

                    <td>{assignment.roleCode}</td>

                    <td>{assignment.roleName}</td>

                    <td>{assignment.effectiveFrom}</td>

                    <td>{assignment.effectiveTo || '-'}</td>

                    <td>{assignment.description || '-'}</td>

                    {isAdmin && (

                      <td>

                        {assignment.effectiveTo ? (

                          <span className="company-role-page__closed">
                            종료됨
                          </span>

                        ) : (

                          <button
                            type="button"
                            className="button button--secondary"
                            disabled={submitting}
                            onClick={() => handleClose(assignment)}
                          >
                            종료
                          </button>

                        )}

                      </td>

                    )}

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {error && (

        <div
          className="company-role-page__error"
          role="alert"
        >
          {error}
        </div>

      )}

    </div>

  );

}


export default CompanyRolePage;
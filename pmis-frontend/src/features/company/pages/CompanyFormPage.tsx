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
  createCompany,
  getCompany,
  updateCompany,
} from '../api/companyApi';

import type {
  Company,
  CompanyCreateRequest,
  CompanyUpdateRequest,
} from '../types/company';

import './CompanyFormPage.css';


interface CompanyFormState {
  companyCode: string;
  companyName: string;
  legalName: string;
  businessRegistrationNumber: string;
  countryCode: string;
  website: string;
  description: string;
}


const INITIAL_FORM: CompanyFormState = {
  companyCode: '',
  companyName: '',
  legalName: '',
  businessRegistrationNumber: '',
  countryCode: 'KOR',
  website: '',
  description: '',
};


function CompanyFormPage() {

  const navigate = useNavigate();

  const { companyId } = useParams();

  const { user } = useAuth();

  const isAdmin = user?.role === 'ROLE_ADMIN';

  const isEditMode = Boolean(companyId);

  const [form, setForm] =
    useState<CompanyFormState>(INITIAL_FORM);

  const [loading, setLoading] = useState(isEditMode);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] =
    useState<string | null>(null);


  /**
   * 수정 모드일 때 기존 회사 정보 조회
   */
  const fetchCompany = useCallback(async () => {

    if (!companyId) {
      return;
    }

    if (!/^[1-9]\d*$/.test(companyId)) {
      setError('올바르지 않은 회사 ID입니다.');
      setLoading(false);
      return;
    }

    try {

      setLoading(true);
      setError(null);

      const company: Company =
        await getCompany(Number(companyId));

      setForm({
        companyCode: company.companyCode,
        companyName: company.companyName,
        legalName: company.legalName ?? '',
        businessRegistrationNumber:
          company.businessRegistrationNumber ?? '',
        countryCode: company.countryCode,
        website: company.website ?? '',
        description: company.description ?? '',
      });

    } catch (err) {

      console.error('회사 정보 조회 실패:', err);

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

    if (isEditMode) {
      fetchCompany();
    }

  }, [fetchCompany, isEditMode]);


  /**
   * 입력값 변경
   */
  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >,
  ) => {

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

  };


  /**
   * 취소
   */
  const handleCancel = () => {

    if (isEditMode && companyId) {
      navigate(`/company/${companyId}/detail`);
      return;
    }

    navigate('/company');

  };


  /**
   * 회사 등록 및 수정
   */
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {

    event.preventDefault();

    if (submitting) {
      return;
    }

    if (!form.companyName.trim()) {
      setError('회사명을 입력해 주세요.');
      return;
    }

    if (!/^[A-Z]{3}$/.test(form.countryCode.trim())) {
      setError('국가 코드는 영문 대문자 3자리로 입력해 주세요.');
      return;
    }

    if (
      !isEditMode &&
      !form.companyCode.trim()
    ) {
      setError('회사 코드를 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {

      if (isEditMode && companyId) {

        const request: CompanyUpdateRequest = {
          companyName: form.companyName.trim(),
          legalName: form.legalName.trim() || undefined,
          businessRegistrationNumber:
            form.businessRegistrationNumber.trim() || undefined,
          countryCode: form.countryCode.trim(),
          website: form.website.trim() || undefined,
          description: form.description.trim() || undefined,
        };

        await updateCompany(
          Number(companyId),
          request,
        );

        navigate(`/company/${companyId}/detail`);

      } else {

        const request: CompanyCreateRequest = {
          companyCode: form.companyCode.trim(),
          companyName: form.companyName.trim(),
          legalName: form.legalName.trim() || undefined,
          businessRegistrationNumber:
            form.businessRegistrationNumber.trim() || undefined,
          countryCode: form.countryCode.trim(),
          website: form.website.trim() || undefined,
          description: form.description.trim() || undefined,
        };

        const createdCompany =
          await createCompany(request);

        navigate(`/company/${createdCompany.id}/detail`);

      }

    } catch (err) {

      console.error('회사 저장 실패:', err);

      setError(
        getApiErrorMessage(
          err,
          isEditMode
            ? '회사 정보 수정에 실패했습니다.'
            : '회사 등록에 실패했습니다.',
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
          회사 등록 및 수정 권한이 없습니다.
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


  if (loading) {

    return (
      <div className="page">

        <div className="state state--loading">
          회사 정보를 불러오는 중입니다.
        </div>

      </div>
    );

  }


  if (error && isEditMode && !form.companyCode) {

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

    <div className="page company-form-page">

      <section className="page__header">

        <div className="page__header-content">

          <div className="page__eyebrow">
            ENTERPRISE MASTER DATA
          </div>

          <h1 className="page__title">
            {isEditMode ? '회사 수정' : '회사 등록'}
          </h1>

          <p className="page__description">
            {isEditMode
              ? '회사 정보를 수정합니다.'
              : '새로운 회사를 등록합니다.'}
          </p>

        </div>

      </section>


      <form
        className="company-form-page__form"
        onSubmit={handleSubmit}
      >

        <div className="company-form-page__grid">

          {!isEditMode && (

            <div className="form__field">

              <label htmlFor="companyCode">
                회사 코드 *
              </label>

              <input
                id="companyCode"
                name="companyCode"
                type="text"
                value={form.companyCode}
                onChange={handleChange}
                maxLength={50}
                required
                disabled={submitting}
                placeholder="예: PREZION"
              />

            </div>

          )}


          <div className="form__field">

            <label htmlFor="companyName">
              회사명 *
            </label>

            <input
              id="companyName"
              name="companyName"
              type="text"
              value={form.companyName}
              onChange={handleChange}
              maxLength={200}
              required
              disabled={submitting}
              placeholder="회사명을 입력하세요."
            />

          </div>


          <div className="form__field">

            <label htmlFor="legalName">
              법인명
            </label>

            <input
              id="legalName"
              name="legalName"
              type="text"
              value={form.legalName}
              onChange={handleChange}
              maxLength={250}
              disabled={submitting}
              placeholder="법인명을 입력하세요."
            />

          </div>


          <div className="form__field">

            <label htmlFor="businessRegistrationNumber">
              사업자등록번호
            </label>

            <input
              id="businessRegistrationNumber"
              name="businessRegistrationNumber"
              type="text"
              value={form.businessRegistrationNumber}
              onChange={handleChange}
              maxLength={30}
              disabled={submitting}
              placeholder="사업자등록번호를 입력하세요."
            />

          </div>


          <div className="form__field">

            <label htmlFor="countryCode">
              국가 코드 *
            </label>

            <input
              id="countryCode"
              name="countryCode"
              type="text"
              value={form.countryCode}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  countryCode: event.target.value.toUpperCase(),
                }))
              }
              maxLength={3}
              pattern="[A-Z]{3}"
              required
              disabled={submitting}
              placeholder="KOR"
            />

          </div>


          <div className="form__field">

            <label htmlFor="website">
              웹사이트
            </label>

            <input
              id="website"
              name="website"
              type="url"
              value={form.website}
              onChange={handleChange}
              maxLength={500}
              disabled={submitting}
              placeholder="https://example.com"
            />

          </div>


          <div className="form__field company-form-page__field--full">

            <label htmlFor="description">
              설명
            </label>

            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={5}
              disabled={submitting}
              placeholder="회사에 대한 설명을 입력하세요."
            />

          </div>

        </div>


        {error && (

          <div
            className="company-form-page__error"
            role="alert"
          >
            {error}
          </div>

        )}


        <div className="company-form-page__actions">

          <button
            type="button"
            className="button button--secondary"
            onClick={handleCancel}
            disabled={submitting}
          >
            취소
          </button>

          <button
            type="submit"
            className="button button--primary"
            disabled={submitting}
          >
            {submitting
              ? '저장 중...'
              : isEditMode
                ? '수정'
                : '등록'}
          </button>

        </div>

      </form>

    </div>

  );

}


export default CompanyFormPage;
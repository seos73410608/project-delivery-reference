
import { useEffect, useState } from 'react';

import './OrganizationForm.css';

import type {
  Organization,
  OrganizationCreateRequest,
  OrganizationType,
  OrganizationUpdateRequest,
} from '../types/organization';

import { ORGANIZATION_TYPE_LABELS } from '../types/organizationLabels';

interface OrganizationFormProps {
  mode: 'create' | 'edit';
  initialData?: Organization;
  organizations: Organization[];
  loading?: boolean;
  onSubmit: (
    request: OrganizationCreateRequest | OrganizationUpdateRequest,
  ) => Promise<void>;
  onCancel: () => void;
}

interface OrganizationFormValues {
  organizationCode: string;
  organizationName: string;
  organizationType: OrganizationType;
  parentOrganizationId: string;
  managerUserId: string;
  effectiveFrom: string;
  effectiveTo: string;
  description: string;
}

const INITIAL_VALUES: OrganizationFormValues = {
  organizationCode: '',
  organizationName: '',
  organizationType: 'DEPARTMENT',
  parentOrganizationId: '',
  managerUserId: '',
  effectiveFrom: '',
  effectiveTo: '',
  description: '',
};

const OrganizationForm = ({
  mode,
  initialData,
  organizations,
  loading = false,
  onSubmit,
  onCancel,
}: OrganizationFormProps) => {
  const [values, setValues] =
    useState<OrganizationFormValues>(INITIAL_VALUES);

  const [errors, setErrors] = useState<
    Partial<Record<keyof OrganizationFormValues, string>>
  >({});

  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (mode !== 'edit' || !initialData) {
      setValues(INITIAL_VALUES);
      return;
    }

    setValues({
      organizationCode: initialData.organizationCode,
      organizationName: initialData.organizationName,
      organizationType: initialData.organizationType,
      parentOrganizationId:
        initialData.parentOrganizationId?.toString() ?? '',
      managerUserId:
        initialData.managerUserId?.toString() ?? '',
      effectiveFrom: initialData.effectiveFrom ?? '',
      effectiveTo: initialData.effectiveTo ?? '',
      description: initialData.description ?? '',
    });
  }, [mode, initialData]);

  const handleChange = (
    field: keyof OrganizationFormValues,
    value: string,
  ) => {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  const validate = (): boolean => {
    const nextErrors: Partial<
      Record<keyof OrganizationFormValues, string>
    > = {};

    if (
      mode === 'create' &&
      !values.organizationCode.trim()
    ) {
      nextErrors.organizationCode =
        '조직 코드를 입력해 주세요.';
    }

    if (values.organizationCode.length > 50) {
      nextErrors.organizationCode =
        '조직 코드는 50자 이내로 입력해 주세요.';
    }

    if (!values.organizationName.trim()) {
      nextErrors.organizationName =
        '조직명을 입력해 주세요.';
    } else if (values.organizationName.length > 200) {
      nextErrors.organizationName =
        '조직명은 200자 이내로 입력해 주세요.';
    }

    if (
      values.parentOrganizationId &&
      !/^[1-9]\d*$/.test(values.parentOrganizationId)
    ) {
      nextErrors.parentOrganizationId =
        '상위 조직 ID는 양의 정수로 입력해 주세요.';
    }

    if (
      values.managerUserId &&
      !/^[1-9]\d*$/.test(values.managerUserId)
    ) {
      nextErrors.managerUserId =
        '책임자 사용자 ID는 양의 정수로 입력해 주세요.';
    }

    if (
      values.effectiveFrom &&
      values.effectiveTo &&
      values.effectiveFrom > values.effectiveTo
    ) {
      nextErrors.effectiveTo =
        '종료일은 시작일보다 빠를 수 없습니다.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!validate() || loading) {
      return;
    }

    setSubmitError('');

    const commonRequest = {
      organizationName: values.organizationName.trim(),
      organizationType: values.organizationType,
      parentOrganizationId: values.parentOrganizationId
        ? Number(values.parentOrganizationId)
        : null,
      managerUserId: values.managerUserId
        ? Number(values.managerUserId)
        : null,
      effectiveFrom: values.effectiveFrom || null,
      effectiveTo: values.effectiveTo || null,
      description: values.description.trim() || null,
    };

    try {
      if (mode === 'create') {
        await onSubmit({
          ...commonRequest,
          organizationCode: values.organizationCode.trim(),
        });
      } else {
        await onSubmit(commonRequest);
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : '조직 저장에 실패했습니다.',
      );
    }
  };

  const parentOrganizations = organizations.filter(
    (organization) =>
      organization.id !== initialData?.id &&
      organization.status === 'ACTIVE',
  );

  return (
    <form
      className="organization-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="organization-form__field">
        <label htmlFor="organization-code">
          조직 코드
          {mode === 'create' && (
            <span className="organization-form__required">
              *
            </span>
          )}
        </label>

        <input
          id="organization-code"
          type="text"
          maxLength={50}
          value={values.organizationCode}
          disabled={mode === 'edit' || loading}
          onChange={(event) =>
            handleChange(
              'organizationCode',
              event.target.value,
            )
          }
        />

        {errors.organizationCode && (
          <span className="organization-form__error">
            {errors.organizationCode}
          </span>
        )}
      </div>

      <div className="organization-form__field">
        <label htmlFor="organization-name">
          조직명 <span className="organization-form__required">*</span>
        </label>

        <input
          id="organization-name"
          type="text"
          maxLength={200}
          value={values.organizationName}
          disabled={loading}
          onChange={(event) =>
            handleChange(
              'organizationName',
              event.target.value,
            )
          }
        />

        {errors.organizationName && (
          <span className="organization-form__error">
            {errors.organizationName}
          </span>
        )}
      </div>

      <div className="organization-form__field">
        <label htmlFor="organization-type">
          조직 유형 <span className="organization-form__required">*</span>
        </label>

        <select
          id="organization-type"
          value={values.organizationType}
          disabled={loading}
          onChange={(event) =>
            handleChange(
              'organizationType',
              event.target.value,
            )
          }
        >
          {Object.entries(ORGANIZATION_TYPE_LABELS).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </select>
      </div>

      <div className="organization-form__field">
        <label htmlFor="parent-organization">
          상위 조직
        </label>

        <select
          id="parent-organization"
          value={values.parentOrganizationId}
          disabled={loading}
          onChange={(event) =>
            handleChange(
              'parentOrganizationId',
              event.target.value,
            )
          }
        >
          <option value="">선택 안 함</option>

          {parentOrganizations.map((organization) => (
            <option
              key={organization.id}
              value={organization.id}
            >
              {organization.organizationName}
              {' ('}
              {organization.organizationCode}
              {')'}
            </option>
          ))}
        </select>

        {errors.parentOrganizationId && (
          <span className="organization-form__error">
            {errors.parentOrganizationId}
          </span>
        )}
      </div>

      <div className="organization-form__field">
        <label htmlFor="manager-user-id">
          책임자 사용자 ID
        </label>

        <input
          id="manager-user-id"
          type="number"
          min={1}
          step={1}
          value={values.managerUserId}
          disabled={loading}
          onChange={(event) =>
            handleChange(
              'managerUserId',
              event.target.value,
            )
          }
        />

        {errors.managerUserId && (
          <span className="organization-form__error">
            {errors.managerUserId}
          </span>
        )}
      </div>

      <div className="organization-form__field">
        <label htmlFor="effective-from">
          적용 시작일
        </label>

        <input
          id="effective-from"
          type="date"
          value={values.effectiveFrom}
          disabled={loading}
          onChange={(event) =>
            handleChange(
              'effectiveFrom',
              event.target.value,
            )
          }
        />
      </div>

      <div className="organization-form__field">
        <label htmlFor="effective-to">
          적용 종료일
        </label>

        <input
          id="effective-to"
          type="date"
          value={values.effectiveTo}
          disabled={loading}
          onChange={(event) =>
            handleChange(
              'effectiveTo',
              event.target.value,
            )
          }
        />

        {errors.effectiveTo && (
          <span className="organization-form__error">
            {errors.effectiveTo}
          </span>
        )}
      </div>

      <div className="organization-form__field organization-form__field--full">
        <label htmlFor="organization-description">
          설명
        </label>

        <textarea
          id="organization-description"
          rows={4}
          value={values.description}
          disabled={loading}
          onChange={(event) =>
            handleChange(
              'description',
              event.target.value,
            )
          }
        />
      </div>

      {submitError && (
        <div
          className="organization-form__submit-error"
          role="alert"
        >
          {submitError}
        </div>
      )}

      <div className="organization-form__actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
        >
          취소
        </button>

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? '저장 중...'
            : mode === 'create'
              ? '조직 등록'
              : '변경 사항 저장'}
        </button>
      </div>
    </form>
  );
};

export default OrganizationForm;

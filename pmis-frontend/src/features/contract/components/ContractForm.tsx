import { useEffect, useState } from 'react';

import './ContractForm.css';

import type {
  Contract,
  ContractCreateRequest,
  ContractType,
  ContractUpdateRequest,
} from '../types/contract';

import { CONTRACT_TYPE_LABELS } from '../types/contractLabels';

interface ContractFormProps {
  mode: 'create' | 'edit';
  initialData?: Contract;
  loading?: boolean;
  onSubmit: (
    request: ContractCreateRequest | ContractUpdateRequest,
  ) => Promise<void>;
  onCancel: () => void;
}

interface ContractFormValues {
  contractCode: string;
  contractName: string;
  contractType: ContractType;
  signedDate: string;
  startDate: string;
  endDate: string;
  currencyCode: string;
  contractAmount: string;
  description: string;
}

const INITIAL_VALUES: ContractFormValues = {
  contractCode: '',
  contractName: '',
  contractType: 'PROJECT',
  signedDate: '',
  startDate: '',
  endDate: '',
  currencyCode: 'KRW',
  contractAmount: '',
  description: '',
};

const ContractForm = ({
  mode,
  initialData,
  loading = false,
  onSubmit,
  onCancel,
}: ContractFormProps) => {
  const [values, setValues] =
    useState<ContractFormValues>(INITIAL_VALUES);

  const [errors, setErrors] = useState<
    Partial<Record<keyof ContractFormValues, string>>
  >({});

  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (mode !== 'edit' || !initialData) {
      setValues(INITIAL_VALUES);
      return;
    }

    setValues({
      contractCode: initialData.contractCode,
      contractName: initialData.contractName,
      contractType: initialData.contractType,
      signedDate: initialData.signedDate ?? '',
      startDate: initialData.startDate,
      endDate: initialData.endDate,
      currencyCode: initialData.currencyCode,
      contractAmount:
        initialData.contractAmount?.toString() ?? '',
      description: initialData.description ?? '',
    });
  }, [mode, initialData]);

  const handleChange = (
    field: keyof ContractFormValues,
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
      Record<keyof ContractFormValues, string>
    > = {};

    if (mode === 'create' && !values.contractCode.trim()) {
      nextErrors.contractCode =
        '계약 코드를 입력해 주세요.';
    } else if (values.contractCode.length > 50) {
      nextErrors.contractCode =
        '계약 코드는 50자 이내로 입력해 주세요.';
    }

    if (!values.contractName.trim()) {
      nextErrors.contractName =
        '계약명을 입력해 주세요.';
    } else if (values.contractName.length > 200) {
      nextErrors.contractName =
        '계약명은 200자 이내로 입력해 주세요.';
    }

    if (!values.startDate) {
      nextErrors.startDate =
        '계약 시작일을 입력해 주세요.';
    }

    if (!values.endDate) {
      nextErrors.endDate =
        '계약 종료일을 입력해 주세요.';
    } else if (
      values.startDate &&
      values.startDate > values.endDate
    ) {
      nextErrors.endDate =
        '계약 종료일은 시작일보다 빠를 수 없습니다.';
    }

    if (!/^[A-Z]{3}$/.test(values.currencyCode)) {
      nextErrors.currencyCode =
        '통화 코드는 영문 대문자 3자리로 입력해 주세요.';
    }

    if (values.contractAmount.trim()) {
      const amount = Number(values.contractAmount);

      if (!Number.isFinite(amount) || amount < 0) {
        nextErrors.contractAmount =
          '계약 금액은 0 이상의 숫자로 입력해 주세요.';
      }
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
      contractName: values.contractName.trim(),
      contractType: values.contractType,
      signedDate: values.signedDate || undefined,
      startDate: values.startDate,
      endDate: values.endDate,
      currencyCode: values.currencyCode.trim(),
      contractAmount: values.contractAmount.trim()
        ? Number(values.contractAmount)
        : undefined,
      description: values.description.trim() || undefined,
    };

    try {
      if (mode === 'create') {
        await onSubmit({
          ...commonRequest,
          contractCode: values.contractCode.trim(),
        });
      } else {
        await onSubmit(commonRequest);
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : '계약 저장에 실패했습니다.',
      );
    }
  };

  return (
    <form
      className="contract-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="contract-form__field">
        <label htmlFor="contract-code">
          계약 코드
          {mode === 'create' && (
            <span className="contract-form__required"> *</span>
          )}
        </label>

        <input
          id="contract-code"
          type="text"
          maxLength={50}
          value={values.contractCode}
          disabled={mode === 'edit' || loading}
          onChange={(event) =>
            handleChange('contractCode', event.target.value)
          }
        />

        {errors.contractCode && (
          <span className="contract-form__error">
            {errors.contractCode}
          </span>
        )}
      </div>

      <div className="contract-form__field">
        <label htmlFor="contract-name">
          계약명 <span className="contract-form__required">*</span>
        </label>

        <input
          id="contract-name"
          type="text"
          maxLength={200}
          value={values.contractName}
          disabled={loading}
          onChange={(event) =>
            handleChange('contractName', event.target.value)
          }
        />

        {errors.contractName && (
          <span className="contract-form__error">
            {errors.contractName}
          </span>
        )}
      </div>

      <div className="contract-form__field">
        <label htmlFor="contract-type">
          계약 유형 <span className="contract-form__required">*</span>
        </label>

        <select
          id="contract-type"
          value={values.contractType}
          disabled={loading}
          onChange={(event) =>
            handleChange('contractType', event.target.value)
          }
        >
          {Object.entries(CONTRACT_TYPE_LABELS).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </select>
      </div>

      <div className="contract-form__field">
        <label htmlFor="signed-date">
          계약 체결일
        </label>

        <input
          id="signed-date"
          type="date"
          value={values.signedDate}
          disabled={loading}
          onChange={(event) =>
            handleChange('signedDate', event.target.value)
          }
        />
      </div>

      <div className="contract-form__field">
        <label htmlFor="start-date">
          계약 시작일 <span className="contract-form__required">*</span>
        </label>

        <input
          id="start-date"
          type="date"
          value={values.startDate}
          disabled={loading}
          onChange={(event) =>
            handleChange('startDate', event.target.value)
          }
        />

        {errors.startDate && (
          <span className="contract-form__error">
            {errors.startDate}
          </span>
        )}
      </div>

      <div className="contract-form__field">
        <label htmlFor="end-date">
          계약 종료일 <span className="contract-form__required">*</span>
        </label>

        <input
          id="end-date"
          type="date"
          value={values.endDate}
          disabled={loading}
          onChange={(event) =>
            handleChange('endDate', event.target.value)
          }
        />

        {errors.endDate && (
          <span className="contract-form__error">
            {errors.endDate}
          </span>
        )}
      </div>

      <div className="contract-form__field">
        <label htmlFor="currency-code">
          통화 코드 <span className="contract-form__required">*</span>
        </label>

        <input
          id="currency-code"
          type="text"
          maxLength={3}
          value={values.currencyCode}
          disabled={loading}
          onChange={(event) =>
            handleChange(
              'currencyCode',
              event.target.value.toUpperCase(),
            )
          }
        />

        {errors.currencyCode && (
          <span className="contract-form__error">
            {errors.currencyCode}
          </span>
        )}
      </div>

      <div className="contract-form__field">
        <label htmlFor="contract-amount">
          계약 금액
        </label>

        <input
          id="contract-amount"
          type="number"
          min={0}
          step="any"
          value={values.contractAmount}
          disabled={loading}
          onChange={(event) =>
            handleChange('contractAmount', event.target.value)
          }
        />

        {errors.contractAmount && (
          <span className="contract-form__error">
            {errors.contractAmount}
          </span>
        )}
      </div>

      <div className="contract-form__field contract-form__field--full">
        <label htmlFor="contract-description">
          계약 설명
        </label>

        <textarea
          id="contract-description"
          rows={4}
          value={values.description}
          disabled={loading}
          onChange={(event) =>
            handleChange('description', event.target.value)
          }
        />
      </div>

      {submitError && (
        <div
          className="contract-form__submit-error"
          role="alert"
        >
          {submitError}
        </div>
      )}

      <div className="contract-form__actions">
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
              ? '계약 등록'
              : '변경 사항 저장'}
        </button>
      </div>
    </form>
  );
};

export default ContractForm;
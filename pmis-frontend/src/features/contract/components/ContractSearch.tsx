import type { KeyboardEvent } from 'react';

import type {
  ContractStatus,
  ContractType,
} from '../types/contract';

import {
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
} from '../types/contractLabels';

import './ContractSearch.css';

export interface ContractSearchFormParams {
  contractCode: string;
  contractName: string;
  contractType: ContractType | '';
  status: ContractStatus | '';
}

interface ContractSearchProps {
  searchParams: ContractSearchFormParams;
  onSearchParamsChange: (
    params: ContractSearchFormParams,
  ) => void;
  onSearch: () => void;
  onReset: () => void;
}

const ContractSearch = ({
  searchParams,
  onSearchParamsChange,
  onSearch,
  onReset,
}: ContractSearchProps) => {
  const handleChange = (
    field: keyof ContractSearchFormParams,
    value: string,
  ) => {
    onSearchParamsChange({
      ...searchParams,
      [field]: value,
    });
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Enter') {
      onSearch();
    }
  };

  return (
    <section className="contract-search">
      <div className="contract-search__field">
        <label htmlFor="contract-code">
          계약 코드
        </label>

        <input
          id="contract-code"
          type="text"
          value={searchParams.contractCode}
          placeholder="계약 코드를 입력하세요."
          onChange={(event) =>
            handleChange('contractCode', event.target.value)
          }
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="contract-search__field">
        <label htmlFor="contract-name">
          계약명
        </label>

        <input
          id="contract-name"
          type="text"
          value={searchParams.contractName}
          placeholder="계약명을 입력하세요."
          onChange={(event) =>
            handleChange('contractName', event.target.value)
          }
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="contract-search__field">
        <label htmlFor="contract-type">
          계약 유형
        </label>

        <select
          id="contract-type"
          value={searchParams.contractType}
          onChange={(event) =>
            handleChange('contractType', event.target.value)
          }
        >
          <option value="">전체</option>

          {Object.entries(CONTRACT_TYPE_LABELS).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </select>
      </div>

      <div className="contract-search__field">
        <label htmlFor="contract-status">
          계약 상태
        </label>

        <select
          id="contract-status"
          value={searchParams.status}
          onChange={(event) =>
            handleChange('status', event.target.value)
          }
        >
          <option value="">전체</option>

          {Object.entries(CONTRACT_STATUS_LABELS).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </select>
      </div>

      <div className="contract-search__actions">
        <button type="button" onClick={onSearch}>
          검색
        </button>

        <button type="button" onClick={onReset}>
          초기화
        </button>
      </div>
    </section>
  );
};

export default ContractSearch;
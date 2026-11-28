import { useState } from 'react';

import type {
  CompanySearchParams,
  CompanyStatus,
} from '../types/company';


interface CompanySearchProps {
  onSearch: (params: CompanySearchParams) => void;
  onReset: () => void;
}


function CompanySearch({
  onSearch,
  onReset,
}: CompanySearchProps) {

  const [companyCode, setCompanyCode] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [businessRegistrationNumber, setBusinessRegistrationNumber] =
    useState('');
  const [countryCode, setCountryCode] = useState('');
  const [status, setStatus] = useState<CompanyStatus | ''>('');


  const handleSearch = () => {

    const params: CompanySearchParams = {
      companyCode: companyCode.trim() || undefined,
      companyName: companyName.trim() || undefined,
      businessRegistrationNumber:
        businessRegistrationNumber.trim() || undefined,
      countryCode: countryCode.trim().toUpperCase() || undefined,
      status: status || undefined,
      page: 0,
      size: 10,
    };

    onSearch(params);
  };


  const handleReset = () => {

    setCompanyCode('');
    setCompanyName('');
    setBusinessRegistrationNumber('');
    setCountryCode('');
    setStatus('');

    onReset();
  };


  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {

    if (event.key === 'Enter') {
      handleSearch();
    }
  };


  return (
    <section className="company-search">

      <div className="company-search__row">

        <div className="form__field">
          <label
            htmlFor="companyCode"
            className="form__label"
          >
            회사 코드
          </label>

          <input
            id="companyCode"
            type="text"
            className="form__input"
            value={companyCode}
            onChange={(event) =>
              setCompanyCode(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="회사 코드를 입력하세요"
          />
        </div>


        <div className="form__field">
          <label
            htmlFor="companyName"
            className="form__label"
          >
            회사명
          </label>

          <input
            id="companyName"
            type="text"
            className="form__input"
            value={companyName}
            onChange={(event) =>
              setCompanyName(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="회사명을 입력하세요"
          />
        </div>


        <div className="form__field">
          <label
            htmlFor="businessRegistrationNumber"
            className="form__label"
          >
            사업자등록번호
          </label>

          <input
            id="businessRegistrationNumber"
            type="text"
            className="form__input"
            value={businessRegistrationNumber}
            onChange={(event) =>
              setBusinessRegistrationNumber(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="사업자등록번호를 입력하세요"
          />
        </div>

      </div>


      <div className="company-search__row">

        <div className="form__field">
          <label
            htmlFor="countryCode"
            className="form__label"
          >
            국가 코드
          </label>

          <input
            id="countryCode"
            type="text"
            className="form__input"
            value={countryCode}
            onChange={(event) =>
              setCountryCode(event.target.value.toUpperCase())
            }
            onKeyDown={handleKeyDown}
            maxLength={3}
            placeholder="예: KOR"
          />
        </div>


        <div className="form__field">
          <label
            htmlFor="companyStatus"
            className="form__label"
          >
            회사 상태
          </label>

          <select
            id="companyStatus"
            className="form__select"
            value={status}
            onChange={(event) =>
              setStatus(
                event.target.value as CompanyStatus | '',
              )
            }
          >
            <option value="">전체</option>
            <option value="ACTIVE">활성</option>
            <option value="INACTIVE">비활성</option>
          </select>
        </div>


        <div className="company-search__actions">

          <button
            type="button"
            className="button button--primary"
            onClick={handleSearch}
          >
            검색
          </button>

          <button
            type="button"
            className="button button--secondary"
            onClick={handleReset}
          >
            초기화
          </button>

        </div>

      </div>

    </section>
  );
}


export default CompanySearch;
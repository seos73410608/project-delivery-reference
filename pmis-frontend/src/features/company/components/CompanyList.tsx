import type { Company } from '../types/company';


interface CompanyListProps {
  companies: Company[];
  loading: boolean;
  onCompanyClick: (company: Company) => void;
}


const STATUS_LABELS: Record<Company['status'], string> = {
  ACTIVE: '활성',
  INACTIVE: '비활성',
};


const STATUS_BADGE_CLASSES: Record<Company['status'], string> = {
  ACTIVE: 'badge--completed',
  INACTIVE: 'badge--cancelled',
};


function CompanyList({
  companies,
  loading,
  onCompanyClick,
}: CompanyListProps) {

  if (loading) {
    return (
      <section className="company-list">
        <div className="state state--loading company-list__loading">
          <div className="spinner" />
          <span className="state__description">
            회사 목록을 불러오는 중입니다...
          </span>
        </div>
      </section>
    );
  }


  if (companies.length === 0) {
    return (
      <section className="company-list">
        <div className="state state--empty company-list__empty">
          <div className="state__icon">
            CO
          </div>

          <strong className="state__title">
            조회된 회사가 없습니다.
          </strong>

          <span className="state__description">
            검색 조건에 해당하는 회사가 없습니다.
          </span>
        </div>
      </section>
    );
  }


  return (
    <section className="company-list">

      <div className="company-list__header">
        <div>
          <h2>Company List</h2>
          <span>회사 목록</span>
        </div>

        <div className="company-list__count">
          <span>Companies</span>
          <strong>{companies.length}</strong>
        </div>
      </div>


      <div className="company-list__table-wrapper">
        <table className="company-list__table">

          <colgroup>
            <col style={{ width: '130px' }} />
            <col style={{ width: '220px' }} />
            <col style={{ width: '170px' }} />
            <col style={{ width: '100px' }} />
            <col style={{ width: '100px' }} />
            <col style={{ width: '160px' }} />
          </colgroup>


          <thead>
            <tr>
              <th>회사 코드</th>
              <th>회사명</th>
              <th>사업자등록번호</th>
              <th>국가</th>
              <th>상태</th>
              <th>최종 수정일</th>
            </tr>
          </thead>


          <tbody>
            {companies.map((company) => (
              <tr key={company.id}>

                <td>
                  <span className="company-list__code">
                    {company.companyCode}
                  </span>
                </td>


                <td>
                  <button
                    type="button"
                    className="button button--link company-list__name"
                    onClick={() => onCompanyClick(company)}
                    title="회사 상세 보기"
                  >
                    {company.companyName}
                  </button>
                </td>


                <td>
                  <span className="company-list__registration-number">
                    {company.businessRegistrationNumber || '-'}
                  </span>
                </td>


                <td>
                  <span className="company-list__country">
                    {company.countryCode}
                  </span>
                </td>


                <td>
                  <span
                    className={
                      `badge ${STATUS_BADGE_CLASSES[company.status]}`
                    }
                  >
                    {STATUS_LABELS[company.status]}
                  </span>
                </td>


                <td>
                  <span className="company-list__date">
                    {company.updatedAt
                      ? new Date(company.updatedAt).toLocaleDateString('ko-KR')
                      : '-'}
                  </span>
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </section>
  );
}


export default CompanyList;
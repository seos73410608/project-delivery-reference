import type { Contract } from '../types/contract';

import {
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
} from '../types/contractLabels';

import './ContractList.css';

interface ContractListProps {
  contracts: Contract[];
  onSelect: (contract: Contract) => void;
}

const ContractList = ({
  contracts,
  onSelect,
}: ContractListProps) => {
  if (contracts.length === 0) {
    return (
      <div className="contract-list__empty">
        조회된 계약이 없습니다.
      </div>
    );
  }

  return (
    <div className="contract-list__wrapper">
      <table className="contract-list">
        <thead>
          <tr>
            <th>계약 코드</th>
            <th>계약명</th>
            <th>계약 유형</th>
            <th>상태</th>
            <th>시작일</th>
            <th>종료일</th>
            <th>계약 금액</th>
          </tr>
        </thead>

        <tbody>
          {contracts.map((contract) => (
            <tr
              key={contract.id}
              onClick={() => onSelect(contract)}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' ||
                  event.key === ' '
                ) {
                  event.preventDefault();
                  onSelect(contract);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`${contract.contractName} 상세 조회`}
            >
              <td>{contract.contractCode}</td>

              <td>{contract.contractName}</td>

              <td>
                {CONTRACT_TYPE_LABELS[contract.contractType]}
              </td>

              <td>
                <span
                  className={`contract-status contract-status--${contract.status.toLowerCase()}`}
                >
                  {CONTRACT_STATUS_LABELS[contract.status]}
                </span>
              </td>

              <td>{contract.startDate}</td>

              <td>{contract.endDate}</td>

              <td>
                {contract.contractAmount === null
                  ? '-'
                  : `${contract.contractAmount.toLocaleString()} ${contract.currencyCode}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ContractList;
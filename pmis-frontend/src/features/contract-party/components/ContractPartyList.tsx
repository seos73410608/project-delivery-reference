import { useState } from 'react';

import './ContractPartyList.css';

import {
  changeContractPartyPrimary,
  closeContractParty,
} from '../api/contractPartyApi';

import type {
  ContractParty,
} from '../types/contractParty';

import {
  CONTRACT_PARTY_ROLE_LABELS,
} from '../types/contractParty';

import { getApiErrorMessage } from '@/api/error';

interface ContractPartyListProps {
  contractId: number;
  parties: ContractParty[];
  isAdmin: boolean;
  onRefresh: () => Promise<void>;
}

function ContractPartyList({
  contractId,
  parties,
  isAdmin,
  onRefresh,
}: ContractPartyListProps) {
  const [processingPartyId, setProcessingPartyId] =
    useState<number | null>(null);

  const [error, setError] = useState<string | null>(null);

  const handleChangePrimary = async (
    party: ContractParty,
  ) => {
    if (party.effectiveTo) {
      return;
    }

    const confirmed = window.confirm(
      party.primary
        ? '이 당사자를 주요 당사자에서 해제하시겠습니까?'
        : '이 당사자를 주요 당사자로 변경하시겠습니까?',
    );

    if (!confirmed) {
      return;
    }

    try {
      setProcessingPartyId(party.id);
      setError(null);

      await changeContractPartyPrimary(
        contractId,
        party.id,
        { primary: !party.primary },
      );

      await onRefresh();
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          '주요 당사자 변경에 실패했습니다.',
        ),
      );
    } finally {
      setProcessingPartyId(null);
    }
  };

  const handleClose = async (
    party: ContractParty,
  ) => {
    if (party.effectiveTo) {
      return;
    }

    const effectiveTo = window.prompt(
      '당사자 종료일을 입력하세요. (YYYY-MM-DD)',
    );

    if (effectiveTo === null) {
      return;
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(effectiveTo)
    ) {
      setError('종료일은 YYYY-MM-DD 형식으로 입력해야 합니다.');
      return;
    }

    const confirmed = window.confirm(
      `${party.companyName} 당사자를 ${effectiveTo} 기준으로 종료하시겠습니까?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setProcessingPartyId(party.id);
      setError(null);

      await closeContractParty(
        contractId,
        party.id,
        { effectiveTo },
      );

      await onRefresh();
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          '계약 당사자 종료에 실패했습니다.',
        ),
      );
    } finally {
      setProcessingPartyId(null);
    }
  };

  return (
    <div className="contract-party-list">

      {error && (
        <div
          className="contract-party-list__error"
          role="alert"
        >
          {error}
        </div>
      )}

      {parties.length === 0 ? (
        <div className="state state--empty">
          등록된 계약 당사자가 없습니다.
        </div>
      ) : (
        <div className="contract-party-list__table-wrapper">
          <table className="contract-party-list__table">
            <thead>
              <tr>
                <th>회사 코드</th>
                <th>회사명</th>
                <th>조직</th>
                <th>역할</th>
                <th>주요 당사자</th>
                <th>시작일</th>
                <th>종료일</th>
                <th>상태</th>
                {isAdmin && <th>관리</th>}
              </tr>
            </thead>

            <tbody>
              {parties.map((party) => {
                const isClosed = party.effectiveTo !== null;
                const isProcessing =
                  processingPartyId === party.id;

                return (
                  <tr key={party.id}>
                    <td>{party.companyCode}</td>

                    <td>{party.companyName}</td>

                    <td>{party.organizationName || '-'}</td>

                    <td>
                      {CONTRACT_PARTY_ROLE_LABELS[party.partyRole]}
                    </td>

                    <td>
                      {party.primary ? '예' : '아니오'}
                    </td>

                    <td>{party.effectiveFrom}</td>

                    <td>{party.effectiveTo || '-'}</td>

                    <td>
                      <span
                        className={
                          isClosed
                            ? 'contract-party-list__status contract-party-list__status--closed'
                            : 'contract-party-list__status contract-party-list__status--active'
                        }
                      >
                        {isClosed ? '종료' : '진행 중'}
                      </span>
                    </td>

                    {isAdmin && (
                      <td>
                        {!isClosed && (
                          <div className="contract-party-list__actions">
                            <button
                              type="button"
                              className="button button--secondary"
                              disabled={isProcessing}
                              onClick={() =>
                                handleChangePrimary(party)
                              }
                            >
                              {party.primary
                                ? '주요 해제'
                                : '주요 지정'}
                            </button>

                            <button
                              type="button"
                              className="button button--danger"
                              disabled={isProcessing}
                              onClick={() =>
                                handleClose(party)
                              }
                            >
                              종료
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ContractPartyList;
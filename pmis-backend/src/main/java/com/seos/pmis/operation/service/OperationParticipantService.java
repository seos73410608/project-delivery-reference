
package com.seos.pmis.operation.service;

import com.seos.common.exception.BusinessException;
import com.seos.pmis.company.entity.Company;
import com.seos.pmis.company.entity.CompanyStatus;
import com.seos.pmis.company.entity.Organization;
import com.seos.pmis.company.entity.OrganizationStatus;
import com.seos.pmis.company.repository.CompanyRepository;
import com.seos.pmis.company.repository.OrganizationRepository;
import com.seos.pmis.operation.dto.request.OperationParticipantCloseRequest;
import com.seos.pmis.operation.dto.request.OperationParticipantCreateRequest;
import com.seos.pmis.operation.dto.request.OperationParticipantPrimaryChangeRequest;
import com.seos.pmis.operation.dto.response.OperationParticipantResponse;
import com.seos.pmis.operation.entity.Operation;
import com.seos.pmis.operation.entity.OperationParticipant;
import com.seos.pmis.operation.entity.OperationParticipantRole;
import com.seos.pmis.operation.exception.OperationErrorCode;
import com.seos.pmis.operation.mapper.OperationParticipantMapper;
import com.seos.pmis.operation.repository.OperationParticipantRepository;
import com.seos.pmis.operation.repository.OperationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OperationParticipantService {

    private final OperationRepository operationRepository;
    private final OperationParticipantRepository participantRepository;
    private final OperationParticipantMapper participantMapper;
    private final CompanyRepository companyRepository;
    private final OrganizationRepository organizationRepository;

    /**
     * 운영 서비스의 전체 참여 이력 조회
     */
    public List<OperationParticipantResponse> getParticipants(
            Long operationId
    ) {
        validateOperation(operationId);

        return participantRepository
                .findByOperationIdOrderByParticipantRoleAscPrimaryDescIdAsc(
                        operationId
                )
                .stream()
                .map(participantMapper::toResponse)
                .toList();
    }

    /**
     * 인계 대상 참여자 목록 조회
     */
    public List<OperationParticipantResponse> findHandoverEligibleParticipants(
            Long operationId,
            LocalDate plannedHandoverDate
    ) {
        validateOperation(operationId);

        List<OperationParticipant> participants =
                plannedHandoverDate == null
                        ? participantRepository
                                .findHandoverEligibleParticipants(operationId)
                        : participantRepository
                                .findHandoverEligibleParticipantsOnDate(
                                        operationId,
                                        plannedHandoverDate
                                );

        return participants.stream()
                .map(participantMapper::toResponse)
                .toList();
    }

    /**
     * 운영 서비스 참여자 등록
     */
    @Transactional
    public OperationParticipantResponse createParticipant(
            Long operationId,
            OperationParticipantCreateRequest request
    ) {
        Operation operation = findOperation(operationId);

        if (request == null || request.getEffectiveFrom() == null) {
            throw new BusinessException(
                    OperationErrorCode.OPERATION_PARTICIPANT_PERIOD_INVALID
            );
        }

        Company company = companyRepository.findById(request.getCompanyId())
                .filter(value -> value.getStatus() == CompanyStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(
                        OperationErrorCode.OPERATION_PARTICIPANT_COMPANY_INVALID
                ));

        Organization organization = null;

        if (request.getOrganizationId() != null) {
            organization = organizationRepository
                    .findById(request.getOrganizationId())
                    .filter(value ->
                            value.getStatus() == OrganizationStatus.ACTIVE
                                    && value.getCompany() != null
                                    && value.getCompany().getId()
                                            .equals(company.getId())
                    )
                    .orElseThrow(() -> new BusinessException(
                            OperationErrorCode.OPERATION_PARTICIPANT_ORGANIZATION_INVALID
                    ));
        }

        if (participantRepository
                .existsByOperationIdAndCompanyIdAndOrganizationIdAndParticipantRoleAndEffectiveToIsNull(
                        operationId,
                        company.getId(),
                        request.getOrganizationId(),
                        request.getRole()
                )) {
            throw new BusinessException(
                    OperationErrorCode.OPERATION_PARTICIPANT_DUPLICATE
            );
        }

        if (request.isPrimary()) {
            clearExistingPrimary(operationId, request.getRole());
        }

        OperationParticipant participant = OperationParticipant.builder()
                .operation(operation)
                .company(company)
                .organization(organization)
                .participantRole(request.getRole())
                .primary(request.isPrimary())
                .effectiveFrom(request.getEffectiveFrom())
                .description(request.getDescription())
                .build();

        OperationParticipant saved = participantRepository.save(participant);

        return participantMapper.toResponse(saved);
    }

    /**
     * 대표 참여자 변경
     */
    @Transactional
    public OperationParticipantResponse changePrimary(
            Long operationId,
            Long participantId,
            OperationParticipantPrimaryChangeRequest request
    ) {
        if (request == null || request.getPrimary() == null) {
            throw new BusinessException(
                    OperationErrorCode.OPERATION_PARTICIPANT_PRIMARY_INVALID
            );
        }

        validateOperation(operationId);

        OperationParticipant participant = findParticipant(
                operationId,
                participantId
        );

        if (participant.getEffectiveTo() != null) {
            throw new BusinessException(
                    OperationErrorCode.OPERATION_PARTICIPANT_PRIMARY_INVALID
            );
        }

        if (request.getPrimary()) {
            clearExistingPrimary(
                    operationId,
                    participant.getParticipantRole()
            );
        }

        participant.changePrimary(request.getPrimary());

        return participantMapper.toResponse(participant);
    }

    /**
     * 운영 서비스 참여 종료
     */
    @Transactional
    public OperationParticipantResponse closeParticipant(
            Long operationId,
            Long participantId,
            OperationParticipantCloseRequest request
    ) {
        if (request == null || request.getEffectiveTo() == null) {
            throw new BusinessException(
                    OperationErrorCode.OPERATION_PARTICIPANT_PERIOD_INVALID
            );
        }

        validateOperation(operationId);

        OperationParticipant participant = findParticipant(
                operationId,
                participantId
        );

        if (participant.getEffectiveTo() != null
                || participant.getEffectiveFrom() == null
                || request.getEffectiveTo().isBefore(
                        participant.getEffectiveFrom()
                )) {
            throw new BusinessException(
                    OperationErrorCode.OPERATION_PARTICIPANT_PERIOD_INVALID
            );
        }

        participant.close(request.getEffectiveTo());

        return participantMapper.toResponse(participant);
    }

    /**
     * 기존 활성 대표 참여자 해제
     */
    private void clearExistingPrimary(
            Long operationId,
            OperationParticipantRole role
    ) {
        List<OperationParticipant> existingPrimaries =
                participantRepository
                        .findByOperationIdAndParticipantRoleAndEffectiveToIsNullAndPrimaryTrue(
                                operationId,
                                role
                        );

        existingPrimaries.forEach(
                participant -> participant.changePrimary(false)
        );
    }

    /**
     * 운영 서비스 조회 및 존재 여부 검증
     */
    private Operation findOperation(Long operationId) {
        if (operationId == null) {
            throw new BusinessException(
                    OperationErrorCode.OPERATION_NOT_FOUND
            );
        }

        return operationRepository.findById(operationId)
                .orElseThrow(() -> new BusinessException(
                        OperationErrorCode.OPERATION_NOT_FOUND
                ));
    }

    private void validateOperation(Long operationId) {
        if (operationId == null
                || !operationRepository.existsById(operationId)) {
            throw new BusinessException(
                    OperationErrorCode.OPERATION_NOT_FOUND
            );
        }
    }

    /**
     * 운영 서비스에 속한 참여자 조회
     */
    private OperationParticipant findParticipant(
            Long operationId,
            Long participantId
    ) {
        return participantRepository
                .findByIdAndOperationId(participantId, operationId)
                .orElseThrow(() -> new BusinessException(
                        OperationErrorCode.OPERATION_PARTICIPANT_NOT_FOUND
                ));
    }
}

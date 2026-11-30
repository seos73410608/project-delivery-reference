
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
import com.seos.pmis.operation.mapper.OperationParticipantMapper;
import com.seos.pmis.operation.repository.OperationParticipantRepository;
import com.seos.pmis.operation.repository.OperationRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("OperationParticipantService 테스트")
class OperationParticipantServiceTest {

    @Mock
    private OperationRepository operationRepository;

    @Mock
    private OperationParticipantRepository participantRepository;

    @Mock
    private OperationParticipantMapper participantMapper;

    @Mock
    private CompanyRepository companyRepository;

    @Mock
    private OrganizationRepository organizationRepository;

    @InjectMocks
    private OperationParticipantService participantService;

    private final LocalDate plannedHandoverDate =
            LocalDate.of(2026, 11, 30);

    private OperationParticipantResponse createResponse() {
        return OperationParticipantResponse.builder()
                .id(100L)
                .role(OperationParticipantRole.OPERATOR)
                .primary(true)
                .effectiveFrom(LocalDate.of(2026, 1, 1))
                .company(OperationParticipantResponse.CompanySummary.builder()
                        .id(10L)
                        .companyCode("COMP-001")
                        .companyName("운영 회사")
                        .build())
                .organization(OperationParticipantResponse.OrganizationSummary.builder()
                        .id(20L)
                        .organizationCode("ORG-001")
                        .organizationName("운영 조직")
                        .build())
                .build();
    }

    private OperationParticipant createParticipant(
            boolean primary,
            LocalDate effectiveFrom,
            LocalDate effectiveTo
    ) {
        return OperationParticipant.builder()
                .operation(mock(Operation.class))
                .company(mock(Company.class))
                .participantRole(OperationParticipantRole.OPERATOR)
                .primary(primary)
                .effectiveFrom(effectiveFrom)
                .effectiveTo(effectiveTo)
                .build();
    }

    private OperationParticipantCreateRequest createRequest(
            Long companyId,
            Long organizationId
    ) {
        OperationParticipantCreateRequest request =
                mock(OperationParticipantCreateRequest.class);

        lenient().when(request.getEffectiveFrom())
                .thenReturn(LocalDate.of(2026, 1, 1));
        lenient().when(request.getCompanyId()).thenReturn(companyId);
        lenient().when(request.getOrganizationId()).thenReturn(organizationId);
        lenient().when(request.getRole())
                .thenReturn(OperationParticipantRole.OPERATOR);
        lenient().when(request.isPrimary()).thenReturn(false);
        lenient().when(request.getDescription()).thenReturn("운영 참여");

        return request;
    }

    private Company activeCompany(Long id) {
        Company company = mock(Company.class);
        lenient().when(company.getId()).thenReturn(id);
        lenient().when(company.getStatus()).thenReturn(CompanyStatus.ACTIVE);
        return company;
    }

    private Organization activeOrganization(
            Company company
    ) {
        Organization organization = mock(Organization.class);
        when(organization.getStatus()).thenReturn(OrganizationStatus.ACTIVE);
        when(organization.getCompany()).thenReturn(company);
        return organization;
    }

    private void stubOperation() {
        when(operationRepository.findById(1L))
                .thenReturn(Optional.of(mock(Operation.class)));
    }

    @Test
    @DisplayName("운영 서비스의 전체 참여 이력을 조회한다")
    void getParticipants() {
        OperationParticipant participant = mock(OperationParticipant.class);
        OperationParticipantResponse expected = createResponse();

        when(operationRepository.existsById(1L)).thenReturn(true);
        when(participantRepository
                .findByOperationIdOrderByParticipantRoleAscPrimaryDescIdAsc(1L))
                .thenReturn(List.of(participant));
        when(participantMapper.toResponse(participant))
                .thenReturn(expected);

        List<OperationParticipantResponse> result =
                participantService.getParticipants(1L);

        assertThat(result).containsExactly(expected);

        verify(participantRepository)
                .findByOperationIdOrderByParticipantRoleAscPrimaryDescIdAsc(1L);
        verify(participantMapper).toResponse(participant);
    }

    @Test
    @DisplayName("예정일 없이 인계 대상 참여자 목록을 조회한다")
    void findHandoverEligibleParticipants_withoutDate() {
        OperationParticipant participant = mock(OperationParticipant.class);
        OperationParticipantResponse expected = createResponse();

        when(operationRepository.existsById(1L)).thenReturn(true);
        when(participantRepository.findHandoverEligibleParticipants(1L))
                .thenReturn(List.of(participant));
        when(participantMapper.toResponse(participant))
                .thenReturn(expected);

        List<OperationParticipantResponse> result =
                participantService.findHandoverEligibleParticipants(1L, null);

        assertThat(result).containsExactly(expected);

        verify(participantRepository)
                .findHandoverEligibleParticipants(1L);
        verify(participantRepository, never())
                .findHandoverEligibleParticipantsOnDate(
                        anyLong(),
                        any(LocalDate.class)
                );
        verify(participantMapper).toResponse(participant);
    }

    @Test
    @DisplayName("예정일 기준으로 유효한 인계 대상 참여자를 조회한다")
    void findHandoverEligibleParticipants_withDate() {
        OperationParticipant participant = mock(OperationParticipant.class);
        OperationParticipantResponse expected = createResponse();

        when(operationRepository.existsById(1L)).thenReturn(true);
        when(participantRepository.findHandoverEligibleParticipantsOnDate(
                1L,
                plannedHandoverDate
        )).thenReturn(List.of(participant));
        when(participantMapper.toResponse(participant))
                .thenReturn(expected);

        List<OperationParticipantResponse> result =
                participantService.findHandoverEligibleParticipants(
                        1L,
                        plannedHandoverDate
                );

        assertThat(result).containsExactly(expected);

        verify(participantRepository)
                .findHandoverEligibleParticipantsOnDate(
                        1L,
                        plannedHandoverDate
                );
        verify(participantRepository, never())
                .findHandoverEligibleParticipants(anyLong());
        verify(participantMapper).toResponse(participant);
    }

    @Test
    @DisplayName("등록된 인계 대상 참여자가 없으면 빈 목록을 반환한다")
    void findHandoverEligibleParticipants_empty() {
        when(operationRepository.existsById(1L)).thenReturn(true);
        when(participantRepository.findHandoverEligibleParticipants(1L))
                .thenReturn(List.of());

        List<OperationParticipantResponse> result =
                participantService.findHandoverEligibleParticipants(1L, null);

        assertThat(result).isEmpty();

        verifyNoInteractions(participantMapper);
    }

    @Test
    @DisplayName("존재하지 않는 운영 서비스의 참여자를 조회할 수 없다")
    void findHandoverEligibleParticipants_operationNotFound() {
        when(operationRepository.existsById(999L)).thenReturn(false);

        assertThatThrownBy(() ->
                participantService.findHandoverEligibleParticipants(999L, null))
                .isInstanceOf(BusinessException.class);

        verifyNoInteractions(participantRepository, participantMapper);
    }

    @Test
    @DisplayName("운영 서비스 ID가 null이면 참여자를 조회할 수 없다")
    void findHandoverEligibleParticipants_nullOperationId() {
        assertThatThrownBy(() ->
                participantService.findHandoverEligibleParticipants(null, null))
                .isInstanceOf(BusinessException.class);

        verifyNoInteractions(
                operationRepository,
                participantRepository,
                participantMapper
        );
    }

    @Test
    @DisplayName("활성 회사의 참여자를 대표 참여자로 등록하고 기존 대표를 해제한다")
    void createParticipant_primary() {
        Operation operation = mock(Operation.class);
        Company company = activeCompany(10L);

        OperationParticipant existingPrimary =
                createParticipant(true, LocalDate.of(2025, 1, 1), null);

        OperationParticipantCreateRequest request = createRequest(10L, null);
        when(request.isPrimary()).thenReturn(true);

        OperationParticipantResponse expected = createResponse();

        when(operationRepository.findById(1L))
                .thenReturn(Optional.of(operation));
        when(companyRepository.findById(10L))
                .thenReturn(Optional.of(company));

        when(participantRepository
                .existsByOperationIdAndCompanyIdAndOrganizationIdAndParticipantRoleAndEffectiveToIsNull(
                        1L, 10L, null, OperationParticipantRole.OPERATOR
                )).thenReturn(false);

        when(participantRepository
                .findByOperationIdAndParticipantRoleAndEffectiveToIsNullAndPrimaryTrue(
                        1L, OperationParticipantRole.OPERATOR
                )).thenReturn(List.of(existingPrimary));

        when(participantRepository.save(any(OperationParticipant.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(participantMapper.toResponse(any(OperationParticipant.class)))
                .thenReturn(expected);

        OperationParticipantResponse result =
                participantService.createParticipant(1L, request);

        assertThat(result).isSameAs(expected);
        assertThat(existingPrimary.isPrimary()).isFalse();

        verify(participantRepository)
                .save(argThat(participant ->
                        participant.isPrimary()
                                && participant.getCompany() == company
                                && participant.getOperation() == operation
                                && participant.getParticipantRole()
                                        == OperationParticipantRole.OPERATOR
                ));
    }

    @Test
    @DisplayName("참여 시작일이 null이면 등록할 수 없다")
    void createParticipant_nullEffectiveFrom() {
        stubOperation();

        OperationParticipantCreateRequest request = createRequest(10L, null);
        when(request.getEffectiveFrom()).thenReturn(null);

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, request))
                .isInstanceOf(BusinessException.class);

        verifyNoInteractions(companyRepository, participantRepository);
    }

    @Test
    @DisplayName("참여 등록 요청이 null이면 등록할 수 없다")
    void createParticipant_nullRequest() {
        stubOperation();

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, null))
                .isInstanceOf(BusinessException.class);

        verifyNoInteractions(companyRepository, participantRepository);
    }

    @Test
    @DisplayName("존재하지 않는 회사의 참여 등록을 거부한다")
    void createParticipant_companyNotFound() {
        stubOperation();

        OperationParticipantCreateRequest request = createRequest(10L, null);

        when(companyRepository.findById(10L))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, request))
                .isInstanceOf(BusinessException.class);

        verify(participantRepository, never()).save(any());
    }

    @Test
    @DisplayName("비활성 회사의 참여 등록을 거부한다")
    void createParticipant_inactiveCompany() {
        stubOperation();

        Company company = mock(Company.class);
        when(company.getStatus()).thenReturn(CompanyStatus.INACTIVE);

        OperationParticipantCreateRequest request = createRequest(10L, null);

        when(companyRepository.findById(10L))
                .thenReturn(Optional.of(company));

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, request))
                .isInstanceOf(BusinessException.class);

        verify(participantRepository, never()).save(any());
    }

    @Test
    @DisplayName("존재하지 않는 조직의 참여 등록을 거부한다")
    void createParticipant_organizationNotFound() {
        stubOperation();

        Company company = activeCompany(10L);
        OperationParticipantCreateRequest request = createRequest(10L, 20L);

        when(companyRepository.findById(10L))
                .thenReturn(Optional.of(company));
        when(organizationRepository.findById(20L))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, request))
                .isInstanceOf(BusinessException.class);

        verify(participantRepository, never()).save(any());
    }

    @Test
    @DisplayName("비활성 조직의 참여 등록을 거부한다")
    void createParticipant_inactiveOrganization() {
        stubOperation();

        Company company = activeCompany(10L);
        Organization organization = mock(Organization.class);
        when(organization.getStatus()).thenReturn(OrganizationStatus.INACTIVE);

        OperationParticipantCreateRequest request = createRequest(10L, 20L);

        when(companyRepository.findById(10L))
                .thenReturn(Optional.of(company));
        when(organizationRepository.findById(20L))
                .thenReturn(Optional.of(organization));

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, request))
                .isInstanceOf(BusinessException.class);

        verify(participantRepository, never()).save(any());
    }

    @Test
    @DisplayName("다른 회사에 속한 조직의 참여 등록을 거부한다")
    void createParticipant_organizationBelongsToAnotherCompany() {
        stubOperation();

        Company company = activeCompany(10L);
        Company anotherCompany = activeCompany(99L);
        Organization organization = activeOrganization(anotherCompany);

        OperationParticipantCreateRequest request = createRequest(10L, 20L);

        when(companyRepository.findById(10L))
                .thenReturn(Optional.of(company));
        when(organizationRepository.findById(20L))
                .thenReturn(Optional.of(organization));

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, request))
                .isInstanceOf(BusinessException.class);

        verify(participantRepository, never()).save(any());
    }

    @Test
    @DisplayName("소속 회사가 없는 조직의 참여 등록을 거부한다")
    void createParticipant_organizationWithoutCompany() {
        stubOperation();

        Company company = activeCompany(10L);
        Organization organization = activeOrganization(null);

        OperationParticipantCreateRequest request = createRequest(10L, 20L);

        when(companyRepository.findById(10L))
                .thenReturn(Optional.of(company));
        when(organizationRepository.findById(20L))
                .thenReturn(Optional.of(organization));

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, request))
                .isInstanceOf(BusinessException.class);

        verify(participantRepository, never()).save(any());
    }

    @Test
    @DisplayName("이미 활성 참여자가 등록되어 있으면 중복 등록을 거부한다")
    void createParticipant_duplicate() {
        stubOperation();

        Company company = activeCompany(10L);
        OperationParticipantCreateRequest request = createRequest(10L, null);

        when(companyRepository.findById(10L))
                .thenReturn(Optional.of(company));

        when(participantRepository
                .existsByOperationIdAndCompanyIdAndOrganizationIdAndParticipantRoleAndEffectiveToIsNull(
                        1L, 10L, null, OperationParticipantRole.OPERATOR
                )).thenReturn(true);

        assertThatThrownBy(() ->
                participantService.createParticipant(1L, request))
                .isInstanceOf(BusinessException.class);

        verify(participantRepository, never()).save(any());
        verify(participantMapper, never()).toResponse(any());
    }

    @Test
    @DisplayName("대표 참여자를 변경하면 기존 대표가 해제된다")
    void changePrimary() {
        OperationParticipant participant =
                createParticipant(false, LocalDate.of(2026, 1, 1), null);

        OperationParticipant existingPrimary =
                createParticipant(true, LocalDate.of(2025, 1, 1), null);

        OperationParticipantPrimaryChangeRequest request =
                mock(OperationParticipantPrimaryChangeRequest.class);

        OperationParticipantResponse expected = createResponse();

        when(request.getPrimary()).thenReturn(true);
        when(operationRepository.existsById(1L)).thenReturn(true);

        when(participantRepository.findByIdAndOperationId(100L, 1L))
                .thenReturn(Optional.of(participant));

        when(participantRepository
                .findByOperationIdAndParticipantRoleAndEffectiveToIsNullAndPrimaryTrue(
                        1L, OperationParticipantRole.OPERATOR
                )).thenReturn(List.of(existingPrimary));

        when(participantMapper.toResponse(participant))
                .thenReturn(expected);

        OperationParticipantResponse result =
                participantService.changePrimary(1L, 100L, request);

        assertThat(result).isSameAs(expected);
        assertThat(participant.isPrimary()).isTrue();
        assertThat(existingPrimary.isPrimary()).isFalse();
    }

    @Test
    @DisplayName("대표 참여자 변경 요청이 null이면 변경할 수 없다")
    void changePrimary_nullRequest() {
        assertThatThrownBy(() ->
                participantService.changePrimary(1L, 100L, null))
                .isInstanceOf(BusinessException.class);

        verifyNoInteractions(participantRepository, participantMapper);
    }

    @Test
    @DisplayName("종료된 참여자의 대표 여부를 변경할 수 없다")
    void changePrimary_closedParticipant() {
        OperationParticipant participant =
                createParticipant(
                        false,
                        LocalDate.of(2026, 1, 1),
                        LocalDate.of(2026, 10, 31)
                );

        OperationParticipantPrimaryChangeRequest request =
                mock(OperationParticipantPrimaryChangeRequest.class);
        when(request.getPrimary()).thenReturn(true);

        when(operationRepository.existsById(1L)).thenReturn(true);
        when(participantRepository.findByIdAndOperationId(100L, 1L))
                .thenReturn(Optional.of(participant));

        assertThatThrownBy(() ->
                participantService.changePrimary(1L, 100L, request))
                .isInstanceOf(BusinessException.class);

        verify(participantRepository, never())
                .findByOperationIdAndParticipantRoleAndEffectiveToIsNullAndPrimaryTrue(
                        anyLong(), any()
                );
        verifyNoInteractions(participantMapper);
    }

    @Test
    @DisplayName("참여 종료일을 정상적으로 반영한다")
    void closeParticipant() {
        LocalDate effectiveFrom = LocalDate.of(2026, 1, 1);
        LocalDate effectiveTo = LocalDate.of(2026, 11, 30);

        OperationParticipant participant =
                createParticipant(true, effectiveFrom, null);

        OperationParticipantCloseRequest request =
                mock(OperationParticipantCloseRequest.class);

        OperationParticipantResponse expected = createResponse();

        when(request.getEffectiveTo()).thenReturn(effectiveTo);
        when(operationRepository.existsById(1L)).thenReturn(true);

        when(participantRepository.findByIdAndOperationId(100L, 1L))
                .thenReturn(Optional.of(participant));

        when(participantMapper.toResponse(participant))
                .thenReturn(expected);

        OperationParticipantResponse result =
                participantService.closeParticipant(1L, 100L, request);

        assertThat(result).isSameAs(expected);
        assertThat(participant.getEffectiveTo()).isEqualTo(effectiveTo);
    }

    @Test
    @DisplayName("참여 종료 요청이 null이면 종료할 수 없다")
    void closeParticipant_nullRequest() {
        assertThatThrownBy(() ->
                participantService.closeParticipant(1L, 100L, null))
                .isInstanceOf(BusinessException.class);

        verifyNoInteractions(participantRepository, participantMapper);
    }

    @Test
    @DisplayName("참여 종료일이 null이면 종료할 수 없다")
    void closeParticipant_nullEffectiveTo() {
        OperationParticipantCloseRequest request =
                mock(OperationParticipantCloseRequest.class);
        when(request.getEffectiveTo()).thenReturn(null);

        assertThatThrownBy(() ->
                participantService.closeParticipant(1L, 100L, request))
                .isInstanceOf(BusinessException.class);

        verifyNoInteractions(participantRepository, participantMapper);
    }

    @Test
    @DisplayName("참여 종료일이 시작일보다 빠르면 종료할 수 없다")
    void closeParticipant_invalidPeriod() {
        OperationParticipant participant =
                createParticipant(
                        true,
                        LocalDate.of(2026, 11, 30),
                        null
                );

        OperationParticipantCloseRequest request =
                mock(OperationParticipantCloseRequest.class);
        when(request.getEffectiveTo())
                .thenReturn(LocalDate.of(2026, 1, 1));

        when(operationRepository.existsById(1L)).thenReturn(true);
        when(participantRepository.findByIdAndOperationId(100L, 1L))
                .thenReturn(Optional.of(participant));

        assertThatThrownBy(() ->
                participantService.closeParticipant(1L, 100L, request))
                .isInstanceOf(BusinessException.class);

        assertThat(participant.getEffectiveTo()).isNull();
        verifyNoInteractions(participantMapper);
    }

    @Test
    @DisplayName("이미 종료된 참여자를 다시 종료할 수 없다")
    void closeParticipant_alreadyClosed() {
        OperationParticipant participant =
                createParticipant(
                        true,
                        LocalDate.of(2026, 1, 1),
                        LocalDate.of(2026, 10, 31)
                );

        OperationParticipantCloseRequest request =
                mock(OperationParticipantCloseRequest.class);
        when(request.getEffectiveTo())
                .thenReturn(LocalDate.of(2026, 11, 30));

        when(operationRepository.existsById(1L)).thenReturn(true);
        when(participantRepository.findByIdAndOperationId(100L, 1L))
                .thenReturn(Optional.of(participant));

        assertThatThrownBy(() ->
                participantService.closeParticipant(1L, 100L, request))
                .isInstanceOf(BusinessException.class);

        assertThat(participant.getEffectiveTo())
                .isEqualTo(LocalDate.of(2026, 10, 31));

        verifyNoInteractions(participantMapper);
    }
}

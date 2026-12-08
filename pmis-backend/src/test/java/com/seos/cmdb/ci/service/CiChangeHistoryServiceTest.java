
package com.seos.cmdb.ci.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.seos.cmdb.ci.entity.CiChangeDetail;
import com.seos.cmdb.ci.entity.CiChangeEventType;
import com.seos.cmdb.ci.entity.CiChangeHistory;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.ci.entity.CiType;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.repository.CiChangeHistoryRepository;
import com.seos.common.exception.BusinessException;
import com.seos.pmis.auth.security.principal.UserPrincipal;
import com.seos.pmis.user.entity.User;
import com.seos.pmis.user.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CiChangeHistoryServiceTest {

    @Mock
    private CiChangeHistoryRepository historyRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private Authentication authentication;

    @Mock
    private UserPrincipal userPrincipal;

    private CiChangeHistoryService ciChangeHistoryService;

    private ConfigurationItem configurationItem;
    private User currentUser;

    @BeforeEach
    void setUp() {
        ciChangeHistoryService = new CiChangeHistoryService(
                historyRepository,
                userRepository,
                new ObjectMapper()
        );

        CiType ciType = CiType.builder()
                .id(1L)
                .code("SERVER")
                .name("서버")
                .assignable(true)
                .enabled(true)
                .build();

        currentUser = User.builder()
                .id(10L)
                .username("manager")
                .name("담당자")
                .email("manager@example.com")
                .enabled(true)
                .build();

        configurationItem = ConfigurationItem.builder()
                .id(100L)
                .ciCode("CI-000001")
                .ciName("운영 서버")
                .ciType(ciType)
                .status(CiStatus.PLANNED)
                .environment(CiEnvironment.PROD)
                .manager(currentUser)
                .location("서울 전산센터")
                .description("운영 서버")
                .build();

        lenient().when(authentication.isAuthenticated()).thenReturn(true);
        lenient().when(authentication.getPrincipal()).thenReturn(userPrincipal);
        lenient().when(userPrincipal.getUserId()).thenReturn(10L);

        SecurityContextHolder.getContext()
                .setAuthentication(authentication);

        lenient().when(userRepository.findById(10L))
                .thenReturn(Optional.of(currentUser));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void recordCreated_CI_생성_이력을_기록한다() {
        // when
        ciChangeHistoryService.recordCreated(configurationItem);

        // then
        ArgumentCaptor<CiChangeHistory> captor =
                ArgumentCaptor.forClass(CiChangeHistory.class);

        verify(historyRepository).save(captor.capture());

        CiChangeHistory history = captor.getValue();

        assertThat(history.getConfigurationItem())
                .isSameAs(configurationItem);
        assertThat(history.getEventType())
                .isEqualTo(CiChangeEventType.CREATED);
        assertThat(history.getChangedBy())
                .isSameAs(currentUser);
        assertThat(history.getChangedByName())
                .isEqualTo("담당자");
        assertThat(history.getChangeSummary())
                .isEqualTo("CI 생성");

        assertThat(history.getDetails()).hasSize(8);

        CiChangeDetail ciNameDetail = history.getDetails()
                .stream()
                .filter(detail ->
                        detail.getAttributeKey().equals("ci_name"))
                .findFirst()
                .orElseThrow();

        assertThat(ciNameDetail.getBeforeData().isNull()).isTrue();
        assertThat(ciNameDetail.getAfterData().asText())
                .isEqualTo("운영 서버");

        CiChangeDetail managerDetail = history.getDetails()
                .stream()
                .filter(detail ->
                        detail.getAttributeKey().equals("manager_id"))
                .findFirst()
                .orElseThrow();

        assertThat(managerDetail.getBeforeData().isNull()).isTrue();
        assertThat(managerDetail.getAfterData().asLong()).isEqualTo(10L);
    }

    @Test
    void recordCreated_추가_생성_속성을_이력에_포함한다() {
        // given
        Map<String, Object[]> additionalAttributes = new LinkedHashMap<>();
        additionalAttributes.put(
                "hostname",
                new Object[]{null, "web-server-01"}
        );
        additionalAttributes.put(
                "serial_number",
                new Object[]{null, "SN-2026-001"}
        );

        // when
        ciChangeHistoryService.recordCreated(
                configurationItem,
                additionalAttributes
        );

        // then
        ArgumentCaptor<CiChangeHistory> captor =
                ArgumentCaptor.forClass(CiChangeHistory.class);

        verify(historyRepository).save(captor.capture());

        CiChangeHistory history = captor.getValue();

        assertThat(history.getEventType())
                .isEqualTo(CiChangeEventType.CREATED);

        assertThat(history.getDetails()).hasSize(10);

        CiChangeDetail hostnameDetail = history.getDetails()
                .stream()
                .filter(detail ->
                        detail.getAttributeKey().equals("hostname"))
                .findFirst()
                .orElseThrow();

        assertThat(hostnameDetail.getBeforeData().isNull()).isTrue();
        assertThat(hostnameDetail.getAfterData().asText())
                .isEqualTo("web-server-01");

        CiChangeDetail serialNumberDetail = history.getDetails()
                .stream()
                .filter(detail ->
                        detail.getAttributeKey().equals("serial_number"))
                .findFirst()
                .orElseThrow();

        assertThat(serialNumberDetail.getBeforeData().isNull()).isTrue();
        assertThat(serialNumberDetail.getAfterData().asText())
                .isEqualTo("SN-2026-001");
    }

    @Test
    void recordUpdated_변경된_속성만_이력으로_기록한다() {
        // given
        Map<String, Object[]> changes = new LinkedHashMap<>();
        changes.put(
                "ci_name",
                new Object[]{"이전 서버명", "변경 서버명"}
        );
        changes.put(
                "location",
                new Object[]{"서울 전산센터", "부산 전산센터"}
        );

        // when
        ciChangeHistoryService.recordUpdated(
                configurationItem,
                changes
        );

        // then
        ArgumentCaptor<CiChangeHistory> captor =
                ArgumentCaptor.forClass(CiChangeHistory.class);

        verify(historyRepository).save(captor.capture());

        CiChangeHistory history = captor.getValue();

        assertThat(history.getEventType())
                .isEqualTo(CiChangeEventType.UPDATED);
        assertThat(history.getChangeSummary())
                .isEqualTo("CI 기본 정보 수정");
        assertThat(history.getDetails()).hasSize(2);

        CiChangeDetail nameDetail = history.getDetails()
                .stream()
                .filter(detail ->
                        detail.getAttributeKey().equals("ci_name"))
                .findFirst()
                .orElseThrow();

        assertThat(nameDetail.getBeforeData().asText())
                .isEqualTo("이전 서버명");
        assertThat(nameDetail.getAfterData().asText())
                .isEqualTo("변경 서버명");
    }

    @Test
    void recordUpdated_사용자_지정_요약을_이력에_기록한다() {
        // given
        Map<String, Object[]> changes = new LinkedHashMap<>();
        changes.put(
                "location",
                new Object[]{"서울 전산센터", "부산 전산센터"}
        );

        String customSummary = "서버 이전에 따른 위치 정보 변경";

        // when
        ciChangeHistoryService.recordUpdated(
                configurationItem,
                changes,
                customSummary
        );

        // then
        ArgumentCaptor<CiChangeHistory> captor =
                ArgumentCaptor.forClass(CiChangeHistory.class);

        verify(historyRepository).save(captor.capture());

        CiChangeHistory history = captor.getValue();

        assertThat(history.getEventType())
                .isEqualTo(CiChangeEventType.UPDATED);
        assertThat(history.getChangeSummary())
                .isEqualTo(customSummary);
        assertThat(history.getDetails()).hasSize(1);
    }

    @Test
    void recordUpdated_변경사항이_없으면_이력을_생성하지_않는다() {
        // when
        ciChangeHistoryService.recordUpdated(
                configurationItem,
                Map.of()
        );

        // then
        verify(historyRepository, never()).save(any());
        verify(userRepository, never()).findById(any());
    }

    @Test
    void recordStatusChanged_CI_상태_변경_이력을_기록한다() {
        // when
        ciChangeHistoryService.recordStatusChanged(
                configurationItem,
                CiStatus.PLANNED,
                CiStatus.ACTIVE
        );

        // then
        ArgumentCaptor<CiChangeHistory> captor =
                ArgumentCaptor.forClass(CiChangeHistory.class);

        verify(historyRepository).save(captor.capture());

        CiChangeHistory history = captor.getValue();

        assertThat(history.getEventType())
                .isEqualTo(CiChangeEventType.STATUS_CHANGED);
        assertThat(history.getChangeSummary())
                .isEqualTo("CI 상태 변경: PLANNED → ACTIVE");
        assertThat(history.getDetails()).hasSize(1);

        CiChangeDetail detail = history.getDetails().get(0);

        assertThat(detail.getAttributeKey()).isEqualTo("status");
        assertThat(detail.getBeforeData().asText())
                .isEqualTo("PLANNED");
        assertThat(detail.getAfterData().asText())
                .isEqualTo("ACTIVE");
    }

    @Test
    void recordStatusChanged_동일한_상태이면_이력을_생성하지_않는다() {
        // when
        ciChangeHistoryService.recordStatusChanged(
                configurationItem,
                CiStatus.ACTIVE,
                CiStatus.ACTIVE
        );

        // then
        verify(historyRepository, never()).save(any());
        verify(userRepository, never()).findById(any());
    }

    @Test
    void recordCreated_인증된_사용자가_없으면_이력을_생성하지_않는다() {
        // given
        SecurityContextHolder.clearContext();

        // when & then
        assertThatThrownBy(() ->
                ciChangeHistoryService.recordCreated(configurationItem)
        ).isInstanceOf(BusinessException.class);

        verify(historyRepository, never()).save(any());
    }

    @Test
    void recordCreated_인증_사용자를_조회할_수_없으면_이력을_생성하지_않는다() {
        // given
        when(userRepository.findById(10L))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() ->
                ciChangeHistoryService.recordCreated(configurationItem)
        ).isInstanceOf(BusinessException.class);

        verify(userRepository).findById(10L);
        verify(historyRepository, never()).save(any());
    }
}

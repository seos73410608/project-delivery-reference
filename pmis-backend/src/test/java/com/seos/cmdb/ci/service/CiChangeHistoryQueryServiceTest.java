
package com.seos.cmdb.ci.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.seos.cmdb.ci.dto.response.CiChangeHistoryResponse;
import com.seos.cmdb.ci.entity.CiChangeDetail;
import com.seos.cmdb.ci.entity.CiChangeEventType;
import com.seos.cmdb.ci.entity.CiChangeHistory;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.cmdb.ci.repository.CiChangeDetailRepository;
import com.seos.cmdb.ci.repository.CiChangeHistoryRepository;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.common.exception.BusinessException;
import com.seos.pmis.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.test.util.ReflectionTestUtils;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CiChangeHistoryQueryServiceTest {

    @Mock
    private ConfigurationItemRepository configurationItemRepository;

    @Mock
    private CiChangeHistoryRepository historyRepository;

    @Mock
    private CiChangeDetailRepository detailRepository;

    @InjectMocks
    private CiChangeHistoryQueryService ciChangeHistoryQueryService;

    private ConfigurationItem configurationItem;
    private User changedBy;
    private CiChangeHistory history;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();

        configurationItem = ConfigurationItem.builder()
                .id(100L)
                .ciCode("CI-000001")
                .ciName("운영 서버")
                .build();

        changedBy = User.builder()
                .id(10L)
                .username("manager")
                .name("담당자")
                .email("manager@example.com")
                .enabled(true)
                .build();

        history = new CiChangeHistory(
                configurationItem,
                CiChangeEventType.UPDATED,
                changedBy,
                "담당자",
                "CI 기본 정보 수정"
        );

        ReflectionTestUtils.setField(history, "id", 500L);
    }

    @Test
    void getChangeHistories_변경_이력과_상세_항목을_조회한다() {
        // given
        Pageable requestedPageable =
                org.springframework.data.domain.PageRequest.of(
                        0,
                        20,
                        Sort.by(Sort.Direction.DESC, "changedAt")
                );

        when(configurationItemRepository.existsById(100L))
                .thenReturn(true);

        when(historyRepository.findAllByConfigurationItem_Id(
                eq(100L),
                any(Pageable.class)
        )).thenReturn(new PageImpl<>(
                List.of(history),
                requestedPageable,
                1
        ));

        CiChangeDetail detail = new CiChangeDetail(
                history,
                "ci_name",
                objectMapper.valueToTree("이전 서버명"),
                objectMapper.valueToTree("운영 서버")
        );

        when(detailRepository.findAllByHistory_IdInOrderByIdAsc(
                List.of(history.getId())
        )).thenReturn(List.of(detail));

        // when
        Page<CiChangeHistoryResponse> result =
                ciChangeHistoryQueryService.getChangeHistories(
                        100L,
                        0,
                        20,
                        "changedAt",
                        "DESC"
                );

        // then
        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getTotalElements()).isEqualTo(1);
        assertThat(result.getNumber()).isZero();
        assertThat(result.getSize()).isEqualTo(20);

        CiChangeHistoryResponse response = result.getContent().get(0);

        assertThat(response.eventType())
                .isEqualTo(CiChangeEventType.UPDATED);
        assertThat(response.changedById()).isEqualTo(10L);
        assertThat(response.changedByName()).isEqualTo("담당자");
        assertThat(response.changeSummary())
                .isEqualTo("CI 기본 정보 수정");

        assertThat(response.details()).hasSize(1);
        assertThat(response.details().get(0).attributeKey())
                .isEqualTo("ci_name");
        assertThat(response.details().get(0).beforeData().asText())
                .isEqualTo("이전 서버명");
        assertThat(response.details().get(0).afterData().asText())
                .isEqualTo("운영 서버");

        verify(detailRepository)
                .findAllByHistory_IdInOrderByIdAsc(List.of(history.getId()));
    }

    @Test
    void getChangeHistories_동일한_정렬값에_ID_내림차순을_추가한다() {
        // given
        when(configurationItemRepository.existsById(100L))
                .thenReturn(true);

        when(historyRepository.findAllByConfigurationItem_Id(
                eq(100L),
                any(Pageable.class)
        )).thenReturn(Page.empty());

        // when
        ciChangeHistoryQueryService.getChangeHistories(
                100L,
                0,
                10,
                "changedAt",
                "DESC"
        );

        // then
        ArgumentCaptor<Pageable> pageableCaptor =
                ArgumentCaptor.forClass(Pageable.class);

        verify(historyRepository).findAllByConfigurationItem_Id(
                eq(100L),
                pageableCaptor.capture()
        );

        Pageable pageable = pageableCaptor.getValue();

        assertThat(pageable.getPageNumber()).isZero();
        assertThat(pageable.getPageSize()).isEqualTo(10);
        assertThat(pageable.getSort().getOrderFor("changedAt").getDirection())
                .isEqualTo(Sort.Direction.DESC);
        assertThat(pageable.getSort().getOrderFor("id").getDirection())
                .isEqualTo(Sort.Direction.DESC);

        verify(detailRepository, never())
                .findAllByHistory_IdInOrderByIdAsc(any());
    }

    @Test
    void getChangeHistories_존재하지_않는_CI이면_예외가_발생한다() {
        // given
        when(configurationItemRepository.existsById(999L))
                .thenReturn(false);

        // when & then
        assertThatThrownBy(() ->
                ciChangeHistoryQueryService.getChangeHistories(
                        999L,
                        0,
                        20,
                        null,
                        null
                )
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(ConfigurationItemErrorCode.CI_NOT_FOUND);

        verify(historyRepository, never())
                .findAllByConfigurationItem_Id(
                        any(),
                        any(Pageable.class)
                );

        verify(detailRepository, never())
                .findAllByHistory_IdInOrderByIdAsc(any());
    }

    @Test
    void getChangeHistories_이력이_없으면_빈_페이지를_반환한다() {
        // given
        when(configurationItemRepository.existsById(100L))
                .thenReturn(true);

        when(historyRepository.findAllByConfigurationItem_Id(
                eq(100L),
                any(Pageable.class)
        )).thenReturn(Page.empty());

        // when
        Page<CiChangeHistoryResponse> result =
                ciChangeHistoryQueryService.getChangeHistories(
                        100L,
                        0,
                        20,
                        null,
                        null
                );

        // then
        assertThat(result).isEmpty();
        assertThat(result.getTotalElements()).isZero();

        verify(detailRepository, never())
                .findAllByHistory_IdInOrderByIdAsc(any());
    }
}

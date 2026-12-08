
package com.seos.cmdb.ci.service;

import com.seos.cmdb.ci.dto.request.ChangeConfigurationItemStatusRequest;
import com.seos.cmdb.ci.dto.request.CreateConfigurationItemRequest;
import com.seos.cmdb.ci.dto.request.UpdateConfigurationItemRequest;
import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.ci.entity.CiType;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.cmdb.ci.mapper.ConfigurationItemMapper;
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
import org.springframework.data.jpa.domain.Specification;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ConfigurationItemServiceTest {

    @Mock
    private ConfigurationItemRepository configurationItemRepository;

    @Mock
    private ConfigurationItemMapper configurationItemMapper;

    @Mock
    private ConfigurationItemCreationService configurationItemCreationService;

    @Mock
    private ConfigurationItemValidationService configurationItemValidationService;

    @Mock
    private CiChangeHistoryService ciChangeHistoryService;

    @InjectMocks
    private ConfigurationItemService configurationItemService;

    private CiType ciType;
    private User manager;
    private ConfigurationItem configurationItem;

    @BeforeEach
    void setUp() {
        ciType = CiType.builder()
                .id(1L)
                .code("SERVER")
                .name("서버")
                .assignable(true)
                .enabled(true)
                .build();

        manager = User.builder()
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
                .version(0L)
                .environment(CiEnvironment.PROD)
                .manager(manager)
                .build();
    }

    @Test
    void create_정상적으로_CI_생성을_위임한다() {
        // given
        CreateConfigurationItemRequest request =
                mock(CreateConfigurationItemRequest.class);

        when(request.getCiName()).thenReturn("운영 서버");
        when(request.getCiTypeId()).thenReturn(1L);
        when(request.getEnvironment()).thenReturn(CiEnvironment.PROD);
        when(request.getManagerId()).thenReturn(10L);
        when(request.getLocation()).thenReturn("서울 전산센터");
        when(request.getDescription()).thenReturn("운영 서버");

        ConfigurationItemResponse response =
                ConfigurationItemResponse.builder()
                        .id(100L)
                        .ciCode("CI-000001")
                        .ciName("운영 서버")
                        .ciTypeId(1L)
                        .status(CiStatus.PLANNED)
                        .version(0L)
                        .build();

        when(configurationItemCreationService.create(
                "운영 서버",
                1L,
                CiEnvironment.PROD,
                10L,
                "서울 전산센터",
                "운영 서버"
        )).thenReturn(configurationItem);

        when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(response);

        // when
        ConfigurationItemResponse result =
                configurationItemService.create(request);

        // then
        assertThat(result.getCiCode()).isEqualTo("CI-000001");
        assertThat(result.getStatus()).isEqualTo(CiStatus.PLANNED);
        assertThat(result.getVersion()).isZero();

        verify(configurationItemCreationService).create(
                "운영 서버",
                1L,
                CiEnvironment.PROD,
                10L,
                "서울 전산센터",
                "운영 서버"
        );
        verify(configurationItemMapper).toResponse(configurationItem);
    }

    @Test
    void search_기본조건으로_CI_목록을_페이지_조회한다() {
        // given
        ConfigurationItemResponse response =
                ConfigurationItemResponse.builder()
                        .id(100L)
                        .ciCode("CI-000001")
                        .ciName("운영 서버")
                        .build();

        when(configurationItemRepository.findAll(
                any(Specification.class),
                any(Pageable.class)
        )).thenReturn(new PageImpl<>(List.of(configurationItem)));

        when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(response);

        // when
        Page<ConfigurationItemResponse> result =
                configurationItemService.search(
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null
                );

        // then
        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getCiCode())
                .isEqualTo("CI-000001");
        assertThat(result.getTotalElements()).isEqualTo(1);

        ArgumentCaptor<Pageable> pageableCaptor =
                ArgumentCaptor.forClass(Pageable.class);

        verify(configurationItemRepository).findAll(
                any(Specification.class),
                pageableCaptor.capture()
        );

        Pageable pageable = pageableCaptor.getValue();

        assertThat(pageable.getPageNumber()).isZero();
        assertThat(pageable.getPageSize()).isEqualTo(10);
        assertThat(pageable.getSort().getOrderFor("ciCode"))
                .isNotNull()
                .extracting(Sort.Order::getDirection)
                .isEqualTo(Sort.Direction.ASC);
    }

    @Test
    void search_검색조건과_페이지_정렬조건을_적용한다() {
        // given
        ConfigurationItemResponse response =
                ConfigurationItemResponse.builder()
                        .id(100L)
                        .ciCode("CI-000001")
                        .ciName("운영 서버")
                        .build();

        when(configurationItemRepository.findAll(
                any(Specification.class),
                any(Pageable.class)
        )).thenReturn(new PageImpl<>(
                List.of(configurationItem),
                org.springframework.data.domain.PageRequest.of(
                        1,
                        20,
                        Sort.by(Sort.Direction.DESC, "ciName")
                ),
                21
        ));

        when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(response);

        // when
        Page<ConfigurationItemResponse> result =
                configurationItemService.search(
                        "WEB",
                        1L,
                        CiStatus.ACTIVE,
                        CiEnvironment.PROD,
                        10L,
                        "전산실",
                        1,
                        20,
                        "ciName",
                        "DESC"
                );

        // then
        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getTotalElements()).isEqualTo(21);
        assertThat(result.getTotalPages()).isEqualTo(2);

        ArgumentCaptor<Specification> specificationCaptor =
                ArgumentCaptor.forClass(Specification.class);
        ArgumentCaptor<Pageable> pageableCaptor =
                ArgumentCaptor.forClass(Pageable.class);

        verify(configurationItemRepository).findAll(
                specificationCaptor.capture(),
                pageableCaptor.capture()
        );

        assertThat(specificationCaptor.getValue()).isNotNull();

        Pageable pageable = pageableCaptor.getValue();

        assertThat(pageable.getPageNumber()).isEqualTo(1);
        assertThat(pageable.getPageSize()).isEqualTo(20);
        assertThat(pageable.getSort().getOrderFor("ciName"))
                .isNotNull()
                .extracting(Sort.Order::getDirection)
                .isEqualTo(Sort.Direction.DESC);
    }

    @Test
    void getById_존재하지_않는_CI이면_예외가_발생한다() {
        // given
        when(configurationItemRepository.findById(999L))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> configurationItemService.getById(999L))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(ConfigurationItemErrorCode.CI_NOT_FOUND);
    }

    @Test
    void update_버전이_일치하면_CI_정보를_수정한다() {
        // given
        UpdateConfigurationItemRequest request =
                createUpdateRequest(
                        "변경된 운영 서버",
                        "변경된 설명",
                        0L
                );

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(configurationItem));

        when(configurationItemValidationService.resolveAssignableCiType(1L))
                .thenReturn(ciType);

        when(configurationItemValidationService.resolveManager(10L))
                .thenReturn(manager);

        when(configurationItemRepository.saveAndFlush(any(ConfigurationItem.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(ConfigurationItemResponse.builder()
                        .id(100L)
                        .ciName("변경된 운영 서버")
                        .version(0L)
                        .build());

        // when
        ConfigurationItemResponse result =
                configurationItemService.update(100L, request);

        // then
        assertThat(configurationItem.getCiName())
                .isEqualTo("변경된 운영 서버");

        assertThat(configurationItem.getDescription())
                .isEqualTo("변경된 설명");

        assertThat(result.getCiName())
                .isEqualTo("변경된 운영 서버");

        verify(ciChangeHistoryService).recordUpdated(
                eq(configurationItem),
                any()
        );

        verify(configurationItemRepository)
                .saveAndFlush(configurationItem);
    }

    @Test
    void update_버전이_일치하지_않으면_충돌_예외가_발생한다() {
        // given
        UpdateConfigurationItemRequest request =
                mock(UpdateConfigurationItemRequest.class);

        when(request.getVersion()).thenReturn(1L);

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(configurationItem));

        // when & then
        assertThatThrownBy(
                () -> configurationItemService.update(100L, request)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(ConfigurationItemErrorCode.CI_VERSION_CONFLICT);

        verify(ciChangeHistoryService, never())
                .recordUpdated(any(), any());

        verify(configurationItemRepository, never())
                .saveAndFlush(any(ConfigurationItem.class));
    }

    @Test
    void update_변경사항이_없으면_변경이력을_생성하지_않는다() {
        // given
        UpdateConfigurationItemRequest request =
                createUpdateRequest(
                        "운영 서버",
                        null,
                        0L
                );

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(configurationItem));

        when(configurationItemValidationService.resolveAssignableCiType(1L))
                .thenReturn(ciType);

        when(configurationItemValidationService.resolveManager(10L))
                .thenReturn(manager);

        when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(ConfigurationItemResponse.builder()
                        .id(100L)
                        .ciName("운영 서버")
                        .version(0L)
                        .build());

        // when
        ConfigurationItemResponse result =
                configurationItemService.update(100L, request);

        // then
        assertThat(result.getCiName()).isEqualTo("운영 서버");

        verify(ciChangeHistoryService, never())
                .recordUpdated(any(), any());

        verify(configurationItemRepository, never())
                .saveAndFlush(any(ConfigurationItem.class));
    }

    @Test
    void changeStatus_정상적으로_CI_상태를_변경한다() {
        // given
        ChangeConfigurationItemStatusRequest request =
                mock(ChangeConfigurationItemStatusRequest.class);

        when(request.getStatus()).thenReturn(CiStatus.ACTIVE);
        when(request.getVersion()).thenReturn(0L);

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(configurationItem));

        when(configurationItemRepository.saveAndFlush(any(ConfigurationItem.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(ConfigurationItemResponse.builder()
                        .id(100L)
                        .status(CiStatus.ACTIVE)
                        .version(0L)
                        .build());

        // when
        ConfigurationItemResponse result =
                configurationItemService.changeStatus(100L, request);

        // then
        assertThat(configurationItem.getStatus())
                .isEqualTo(CiStatus.ACTIVE);

        assertThat(result.getStatus())
                .isEqualTo(CiStatus.ACTIVE);

        verify(ciChangeHistoryService).recordStatusChanged(
                configurationItem,
                CiStatus.PLANNED,
                CiStatus.ACTIVE
        );

        verify(configurationItemRepository)
                .saveAndFlush(configurationItem);
    }

    @Test
    void changeStatus_허용되지_않은_상태_전이는_거부한다() {
        // given
        ChangeConfigurationItemStatusRequest request =
                mock(ChangeConfigurationItemStatusRequest.class);

        when(request.getStatus()).thenReturn(CiStatus.DISPOSED);
        when(request.getVersion()).thenReturn(0L);

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(configurationItem));

        // when & then
        assertThatThrownBy(
                () -> configurationItemService.changeStatus(100L, request)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(
                        ConfigurationItemErrorCode.CI_INVALID_STATUS_TRANSITION
                );

        assertThat(configurationItem.getStatus())
                .isEqualTo(CiStatus.PLANNED);

        verify(ciChangeHistoryService, never())
                .recordStatusChanged(any(), any(), any());

        verify(configurationItemRepository, never())
                .saveAndFlush(any(ConfigurationItem.class));
    }

    @Test
    void changeStatus_버전이_일치하지_않으면_충돌_예외가_발생한다() {
        // given
        ChangeConfigurationItemStatusRequest request =
                mock(ChangeConfigurationItemStatusRequest.class);

        when(request.getVersion()).thenReturn(1L);

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(configurationItem));

        // when & then
        assertThatThrownBy(
                () -> configurationItemService.changeStatus(100L, request)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(ConfigurationItemErrorCode.CI_VERSION_CONFLICT);

        assertThat(configurationItem.getStatus())
                .isEqualTo(CiStatus.PLANNED);

        verify(ciChangeHistoryService, never())
                .recordStatusChanged(any(), any(), any());

        verify(configurationItemRepository, never())
                .saveAndFlush(any(ConfigurationItem.class));
    }

    private UpdateConfigurationItemRequest createUpdateRequest(
            String ciName,
            String description,
            Long version
    ) {
        UpdateConfigurationItemRequest request =
                mock(UpdateConfigurationItemRequest.class);

        when(request.getCiName()).thenReturn(ciName);
        when(request.getCiTypeId()).thenReturn(1L);
        when(request.getEnvironment()).thenReturn(CiEnvironment.PROD);
        when(request.getManagerId()).thenReturn(10L);
        when(request.getLocation()).thenReturn(null);
        when(request.getDescription()).thenReturn(description);
        when(request.getVersion()).thenReturn(version);

        return request;
    }
}

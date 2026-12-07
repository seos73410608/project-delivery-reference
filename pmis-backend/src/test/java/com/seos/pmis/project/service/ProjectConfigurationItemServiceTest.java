package com.seos.pmis.project.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.cmdb.ci.mapper.ConfigurationItemMapper;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.common.exception.BusinessException;
import com.seos.pmis.project.dto.request.LinkConfigurationItemRequest;
import com.seos.pmis.project.dto.response.ProjectConfigurationItemResponse;
import com.seos.pmis.project.entity.Project;
import com.seos.pmis.project.entity.ProjectConfigurationItem;
import com.seos.pmis.project.repository.ProjectConfigurationItemRepository;
import com.seos.pmis.project.repository.ProjectRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectConfigurationItemServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private ConfigurationItemRepository configurationItemRepository;

    @Mock
    private ProjectConfigurationItemRepository projectConfigurationItemRepository;

    @Mock
    private ConfigurationItemMapper configurationItemMapper;

    @InjectMocks
    private ProjectConfigurationItemService projectConfigurationItemService;

    @Test
    void getAll_프로젝트에_연결된_CI_목록을_조회한다() {
        // given
        Long projectId = 1L;

        Project project = mock(Project.class);
        ConfigurationItem configurationItem = mock(ConfigurationItem.class);
        ProjectConfigurationItem association = mock(ProjectConfigurationItem.class);

        ConfigurationItemResponse ciResponse =
                ConfigurationItemResponse.builder()
                        .id(10L)
                        .ciCode("CI-001")
                        .ciName("테스트 서버")
                        .build();

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));
        when(projectConfigurationItemRepository
                .findByProject_IdOrderByCreatedAtDesc(projectId))
                .thenReturn(List.of(association));
        when(association.getConfigurationItem())
                .thenReturn(configurationItem);
        when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(ciResponse);

        // when
        List<ProjectConfigurationItemResponse> response =
                projectConfigurationItemService.getAll(projectId);

        // then
        assertThat(response).hasSize(1);
        assertThat(response.get(0).getConfigurationItem())
                .isSameAs(ciResponse);

        verify(projectRepository).findById(projectId);
        verify(projectConfigurationItemRepository)
                .findByProject_IdOrderByCreatedAtDesc(projectId);
        verify(configurationItemMapper).toResponse(configurationItem);
    }

    @Test
    void getAll_프로젝트가_없으면_예외가_발생한다() {
        // given
        Long projectId = 999L;

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(
                () -> projectConfigurationItemService.getAll(projectId)
        ).isInstanceOf(BusinessException.class);

        verifyNoInteractions(
                configurationItemRepository,
                projectConfigurationItemRepository,
                configurationItemMapper
        );
    }

    @Test
    void link_프로젝트에_CI를_정상적으로_연결한다() {
        // given
        Long projectId = 1L;
        Long ciId = 10L;

        Project project = mock(Project.class);
        ConfigurationItem configurationItem = mock(ConfigurationItem.class);

        LinkConfigurationItemRequest request =
                mock(LinkConfigurationItemRequest.class);

        ConfigurationItemResponse ciResponse =
                ConfigurationItemResponse.builder()
                        .id(ciId)
                        .ciCode("CI-001")
                        .ciName("테스트 서버")
                        .build();

        when(request.getCiId()).thenReturn(ciId);
        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));
        when(configurationItemRepository.findById(ciId))
                .thenReturn(Optional.of(configurationItem));
        when(configurationItem.getId()).thenReturn(ciId);
        when(projectConfigurationItemRepository
                .existsByProject_IdAndConfigurationItem_Id(projectId, ciId))
                .thenReturn(false);
        when(projectConfigurationItemRepository.save(any(ProjectConfigurationItem.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(ciResponse);

        // when
        ProjectConfigurationItemResponse response =
                projectConfigurationItemService.link(projectId, request);

        // then
        assertThat(response.getConfigurationItem()).isSameAs(ciResponse);
        assertThat(response.getId()).isNull();
        assertThat(response.getCreatedAt()).isNotNull();

        ArgumentCaptor<ProjectConfigurationItem> captor =
                ArgumentCaptor.forClass(ProjectConfigurationItem.class);

        verify(projectConfigurationItemRepository).save(captor.capture());

        ProjectConfigurationItem saved = captor.getValue();
        assertThat(saved.getProject()).isSameAs(project);
        assertThat(saved.getConfigurationItem()).isSameAs(configurationItem);
        assertThat(saved.getCreatedAt()).isNotNull();
    }

    @Test
    void link_이미_연결된_CI이면_예외가_발생한다() {
        // given
        Long projectId = 1L;
        Long ciId = 10L;

        Project project = mock(Project.class);
        ConfigurationItem configurationItem = mock(ConfigurationItem.class);
        LinkConfigurationItemRequest request =
                mock(LinkConfigurationItemRequest.class);

        when(request.getCiId()).thenReturn(ciId);
        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));
        when(configurationItemRepository.findById(ciId))
                .thenReturn(Optional.of(configurationItem));
        when(configurationItem.getId()).thenReturn(ciId);
        when(projectConfigurationItemRepository
                .existsByProject_IdAndConfigurationItem_Id(projectId, ciId))
                .thenReturn(true);

        // when & then
        assertThatThrownBy(
                () -> projectConfigurationItemService.link(projectId, request)
        ).isInstanceOf(BusinessException.class);

        verify(projectConfigurationItemRepository, never())
                .save(any(ProjectConfigurationItem.class));
        verifyNoInteractions(configurationItemMapper);
    }

    @Test
    void link_프로젝트가_없으면_예외가_발생한다() {
        // given
        Long projectId = 999L;
        LinkConfigurationItemRequest request =
                mock(LinkConfigurationItemRequest.class);

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(
                () -> projectConfigurationItemService.link(projectId, request)
        ).isInstanceOf(BusinessException.class);

        verifyNoInteractions(
                configurationItemRepository,
                projectConfigurationItemRepository,
                configurationItemMapper
        );
    }

    @Test
    void link_CI가_없으면_예외가_발생한다() {
        // given
        Long projectId = 1L;
        Long ciId = 999L;

        Project project = mock(Project.class);
        LinkConfigurationItemRequest request =
                mock(LinkConfigurationItemRequest.class);

        when(request.getCiId()).thenReturn(ciId);
        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));
        when(configurationItemRepository.findById(ciId))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(
                () -> projectConfigurationItemService.link(projectId, request)
        ).isInstanceOf(BusinessException.class);

        verifyNoInteractions(
                projectConfigurationItemRepository,
                configurationItemMapper
        );
    }

    @Test
    void unlink_프로젝트와_CI의_연결을_해제한다() {
        // given
        Long projectId = 1L;
        Long ciId = 10L;

        Project project = mock(Project.class);
        ConfigurationItem configurationItem = mock(ConfigurationItem.class);
        ProjectConfigurationItem association =
                mock(ProjectConfigurationItem.class);

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));
        when(configurationItemRepository.findById(ciId))
                .thenReturn(Optional.of(configurationItem));
        when(projectConfigurationItemRepository
                .findByProject_IdAndConfigurationItem_Id(projectId, ciId))
                .thenReturn(Optional.of(association));

        // when
        projectConfigurationItemService.unlink(projectId, ciId);

        // then
        verify(projectConfigurationItemRepository).delete(association);
    }

    @Test
    void unlink_연결이_없으면_예외가_발생한다() {
        // given
        Long projectId = 1L;
        Long ciId = 10L;

        Project project = mock(Project.class);
        ConfigurationItem configurationItem = mock(ConfigurationItem.class);

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));
        when(configurationItemRepository.findById(ciId))
                .thenReturn(Optional.of(configurationItem));
        when(projectConfigurationItemRepository
                .findByProject_IdAndConfigurationItem_Id(projectId, ciId))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(
                () -> projectConfigurationItemService.unlink(projectId, ciId)
        ).isInstanceOf(BusinessException.class);

        verify(projectConfigurationItemRepository, never())
                .delete(any(ProjectConfigurationItem.class));
    }

    @Test
    void link_존재하지_않는_CI는_CI_NOT_FOUND_오류로_처리한다() {
        // given
        Long projectId = 1L;
        Long ciId = 999L;

        Project project = mock(Project.class);
        LinkConfigurationItemRequest request =
                mock(LinkConfigurationItemRequest.class);

        when(request.getCiId()).thenReturn(ciId);
        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));
        when(configurationItemRepository.findById(ciId))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(
                () -> projectConfigurationItemService.link(projectId, request)
        )
                .isInstanceOf(BusinessException.class)
                .hasMessage(ConfigurationItemErrorCode.CI_NOT_FOUND.getMessage());

        verifyNoInteractions(projectConfigurationItemRepository);
    }
}

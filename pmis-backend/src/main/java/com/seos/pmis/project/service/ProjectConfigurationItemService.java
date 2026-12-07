package com.seos.pmis.project.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.cmdb.ci.mapper.ConfigurationItemMapper;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.common.exception.BusinessException;
import com.seos.common.exception.code.CommonErrorCode;
import com.seos.pmis.project.dto.request.LinkConfigurationItemRequest;
import com.seos.pmis.project.dto.response.ProjectConfigurationItemResponse;
import com.seos.pmis.project.entity.Project;
import com.seos.pmis.project.entity.ProjectConfigurationItem;
import com.seos.pmis.project.exception.ProjectConfigurationItemErrorCode;
import com.seos.pmis.project.repository.ProjectConfigurationItemRepository;
import com.seos.pmis.project.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProjectConfigurationItemService {

    private final ProjectRepository projectRepository;
    private final ConfigurationItemRepository configurationItemRepository;
    private final ProjectConfigurationItemRepository projectConfigurationItemRepository;
    private final ConfigurationItemMapper configurationItemMapper;

    /**
     * 프로젝트에 연결된 Configuration Item 목록 조회
     */
    public List<ProjectConfigurationItemResponse> getAll(Long projectId) {

        findProject(projectId);

        return projectConfigurationItemRepository
                .findByProject_IdOrderByCreatedAtDesc(projectId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    /**
     * 프로젝트에 Configuration Item 연결
     */
    @Transactional
    public ProjectConfigurationItemResponse link(
            Long projectId,
            LinkConfigurationItemRequest request
    ) {

        Project project = findProject(projectId);
        ConfigurationItem configurationItem =
                findConfigurationItem(request.getCiId());

        if (projectConfigurationItemRepository
                .existsByProject_IdAndConfigurationItem_Id(
                        projectId,
                        configurationItem.getId()
                )) {
            throw new BusinessException(
                    ProjectConfigurationItemErrorCode.CI_ALREADY_LINKED
            );
        }

        ProjectConfigurationItem projectConfigurationItem =
                new ProjectConfigurationItem(project, configurationItem);

        ProjectConfigurationItem saved =
                projectConfigurationItemRepository.save(projectConfigurationItem);

        return toResponse(saved);
    }

    /**
     * 프로젝트에서 Configuration Item 연결 해제
     */
    @Transactional
    public void unlink(Long projectId, Long ciId) {

        findProject(projectId);
        findConfigurationItem(ciId);

        ProjectConfigurationItem projectConfigurationItem =
                projectConfigurationItemRepository
                        .findByProject_IdAndConfigurationItem_Id(
                                projectId,
                                ciId
                        )
                        .orElseThrow(() -> new BusinessException(
                                CommonErrorCode.RESOURCE_NOT_FOUND
                        ));

        projectConfigurationItemRepository.delete(projectConfigurationItem);
    }

    /**
     * 프로젝트 조회 공통 처리
     */
    private Project findProject(Long projectId) {

        return projectRepository.findById(projectId)
                .orElseThrow(() -> new BusinessException(
                        CommonErrorCode.RESOURCE_NOT_FOUND
                ));
    }

    /**
     * Configuration Item 조회 공통 처리
     */
    private ConfigurationItem findConfigurationItem(Long ciId) {

        return configurationItemRepository.findById(ciId)
                .orElseThrow(() -> new BusinessException(
                        ConfigurationItemErrorCode.CI_NOT_FOUND
                ));
    }

    /**
     * Entity → Response
     */
    private ProjectConfigurationItemResponse toResponse(
            ProjectConfigurationItem projectConfigurationItem
    ) {

        ConfigurationItemResponse configurationItemResponse =
                configurationItemMapper.toResponse(
                        projectConfigurationItem.getConfigurationItem()
                );

        return ProjectConfigurationItemResponse.builder()
                .id(projectConfigurationItem.getId())
                .configurationItem(configurationItemResponse)
                .createdAt(projectConfigurationItem.getCreatedAt())
                .build();
    }
}

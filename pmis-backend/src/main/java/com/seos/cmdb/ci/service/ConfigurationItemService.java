package com.seos.cmdb.ci.service;

import com.seos.cmdb.ci.dto.request.ChangeConfigurationItemStatusRequest;
import com.seos.cmdb.ci.dto.request.CreateConfigurationItemRequest;
import com.seos.cmdb.ci.dto.request.UpdateConfigurationItemRequest;
import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.ci.entity.CiType;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.mapper.ConfigurationItemMapper;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.common.exception.BusinessException;
import com.seos.pmis.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ConfigurationItemService {

    private final ConfigurationItemRepository configurationItemRepository;
    private final ConfigurationItemMapper configurationItemMapper;
    private final ConfigurationItemCreationService configurationItemCreationService;
    private final ConfigurationItemValidationService configurationItemValidationService;
    private final CiChangeHistoryService ciChangeHistoryService;

    /**
     * Configuration Item 생성
     */
    @Transactional
    public ConfigurationItemResponse create(
            CreateConfigurationItemRequest request
    ) {

        ConfigurationItem configurationItem =
                configurationItemCreationService.create(
                        request.getCiName(),
                        request.getCiTypeId(),
                        request.getEnvironment(),
                        request.getManagerId(),
                        request.getLocation(),
                        request.getDescription()
                );

        return configurationItemMapper.toResponse(configurationItem);
    }

    /**
     * 전체 Configuration Item 조회
     */
    public List<ConfigurationItemResponse> getAll() {

        return configurationItemRepository
                .findAll(Sort.by(Sort.Direction.ASC, "ciCode"))
                .stream()
                .map(configurationItemMapper::toResponse)
                .toList();
    }

    /**
     * Configuration Item 단건 조회
     */
    public ConfigurationItemResponse getById(Long id) {

        return configurationItemMapper.toResponse(
                findConfigurationItem(id)
        );
    }

    /**
     * Configuration Item 기본 정보 수정
     */
    @Transactional
    public ConfigurationItemResponse update(
            Long id,
            UpdateConfigurationItemRequest request
    ) {

        ConfigurationItem configurationItem =
                findConfigurationItem(id);

        CiType newCiType =
                configurationItemValidationService.resolveAssignableCiType(
                        request.getCiTypeId()
                );

        User newManager =
                configurationItemValidationService.resolveManager(
                        request.getManagerId()
                );

        Map<String, Object[]> changes = new LinkedHashMap<>();

        addChange(
                changes,
                "ci_name",
                configurationItem.getCiName(),
                request.getCiName()
        );

        addChange(
                changes,
                "ci_type_id",
                configurationItem.getCiType().getId(),
                newCiType.getId()
        );

        addChange(
                changes,
                "environment",
                configurationItem.getEnvironment(),
                request.getEnvironment()
        );

        addChange(
                changes,
                "manager_id",
                configurationItem.getManager() == null
                        ? null
                        : configurationItem.getManager().getId(),
                newManager == null ? null : newManager.getId()
        );

        addChange(
                changes,
                "location",
                configurationItem.getLocation(),
                request.getLocation()
        );

        addChange(
                changes,
                "description",
                configurationItem.getDescription(),
                request.getDescription()
        );

        configurationItem.update(
                request.getCiName(),
                newCiType,
                request.getEnvironment(),
                newManager,
                request.getLocation(),
                request.getDescription()
        );

        ciChangeHistoryService.recordUpdated(
                configurationItem,
                changes
        );

        return configurationItemMapper.toResponse(configurationItem);
    }

    /**
     * Configuration Item 상태 변경
     */
    @Transactional
    public ConfigurationItemResponse changeStatus(
            Long id,
            ChangeConfigurationItemStatusRequest request
    ) {

        ConfigurationItem configurationItem =
                findConfigurationItem(id);

        CiStatus beforeStatus = configurationItem.getStatus();
        CiStatus afterStatus = request.getStatus();

        configurationItem.changeStatus(afterStatus);

        ciChangeHistoryService.recordStatusChanged(
                configurationItem,
                beforeStatus,
                afterStatus
        );

        return configurationItemMapper.toResponse(configurationItem);
    }

    /**
     * 실제 값이 달라진 경우에만 변경 항목 추가
     */
    private void addChange(
            Map<String, Object[]> changes,
            String key,
            Object before,
            Object after
    ) {
        if (!Objects.equals(before, after)) {
            changes.put(key, new Object[]{before, after});
        }
    }

    /**
     * Configuration Item 조회 공통 처리
     */
    private ConfigurationItem findConfigurationItem(Long id) {

        return configurationItemRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        ConfigurationItemErrorCode.CI_NOT_FOUND
                ));
    }
}

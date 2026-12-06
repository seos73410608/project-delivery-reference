package com.seos.cmdb.server.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.cmdb.ci.mapper.ConfigurationItemMapper;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.cmdb.ci.service.CiChangeHistoryService;
import com.seos.cmdb.server.dto.request.UpdateServerDetailRequest;
import com.seos.cmdb.server.dto.response.ServerRegistrationResponse;
import com.seos.cmdb.server.entity.ServerDetail;
import com.seos.cmdb.server.exception.ServerErrorCode;
import com.seos.cmdb.server.repository.ServerDetailRepository;
import com.seos.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional
public class ServerDetailUpdateService {

    private static final String SERVER_CI_TYPE_CODE = "SERVER";

    private final ConfigurationItemRepository configurationItemRepository;
    private final ServerDetailRepository serverDetailRepository;
    private final ConfigurationItemMapper configurationItemMapper;
    private final CiChangeHistoryService ciChangeHistoryService;

    /**
     * 서버 상세정보 전체 수정
     */
    public ServerRegistrationResponse updateServerDetail(
            Long ciId,
            UpdateServerDetailRequest request
    ) {

        // 1. CI 존재 여부 확인
        ConfigurationItem configurationItem =
                configurationItemRepository.findById(ciId)
                        .orElseThrow(() -> new BusinessException(
                                ConfigurationItemErrorCode.CI_NOT_FOUND
                        ));

        // 2. SERVER 유형 확인
        if (!SERVER_CI_TYPE_CODE.equals(
                configurationItem.getCiType().getCode())) {
            throw new BusinessException(
                    ServerErrorCode.SERVER_CI_TYPE_REQUIRED
            );
        }

        // 3. 서버 상세정보 조회
        ServerDetail serverDetail =
                serverDetailRepository.findByConfigurationItemId(ciId)
                        .orElseThrow(() -> new BusinessException(
                                ServerErrorCode.SERVER_DETAIL_NOT_FOUND
                        ));

        // 4. 수정 전후 변경사항 계산
        Map<String, Object[]> changes =
                collectChanges(serverDetail, request);

        // 5. 서버 상세정보 전체 수정
        serverDetail.updateDetails(
                request.getHostname(),
                request.getServerCategory(),
                request.getManagementIp(),
                request.getOsName(),
                request.getOsVersion(),
                request.getCpuCores(),
                request.getMemorySizeMb(),
                request.getVirtualizationPlatform()
        );

        // 6. 변경된 속성만 수정 이력 기록
        ciChangeHistoryService.recordUpdated(
                configurationItem,
                changes,
                "서버 상세정보 수정"
        );

        // 7. 공통 CI 응답 생성
        ConfigurationItemResponse ciResponse =
                configurationItemMapper.toResponse(configurationItem);

        // 8. 서버 상세정보 응답 생성
        ServerRegistrationResponse.ServerDetailResponse detailResponse =
                ServerRegistrationResponse.ServerDetailResponse.builder()
                        .hostname(serverDetail.getHostname())
                        .managementIp(serverDetail.getManagementIp())
                        .serverCategory(serverDetail.getServerCategory())
                        .osName(serverDetail.getOsName())
                        .osVersion(serverDetail.getOsVersion())
                        .cpuCores(serverDetail.getCpuCores())
                        .memorySizeMb(serverDetail.getMemorySizeMb())
                        .virtualizationPlatform(
                                serverDetail.getVirtualizationPlatform()
                        )
                        .build();

        return ServerRegistrationResponse.from(
                ciResponse,
                detailResponse
        );
    }

    private Map<String, Object[]> collectChanges(
            ServerDetail serverDetail,
            UpdateServerDetailRequest request
    ) {
        Map<String, Object[]> changes = new LinkedHashMap<>();

        addChange(
                changes,
                "server.hostname",
                serverDetail.getHostname(),
                request.getHostname()
        );
        addChange(
                changes,
                "server.server_category",
                serverDetail.getServerCategory(),
                request.getServerCategory()
        );
        addChange(
                changes,
                "server.management_ip",
                serverDetail.getManagementIp(),
                request.getManagementIp()
        );
        addChange(
                changes,
                "server.os_name",
                serverDetail.getOsName(),
                request.getOsName()
        );
        addChange(
                changes,
                "server.os_version",
                serverDetail.getOsVersion(),
                request.getOsVersion()
        );
        addChange(
                changes,
                "server.cpu_cores",
                serverDetail.getCpuCores(),
                request.getCpuCores()
        );
        addChange(
                changes,
                "server.memory_size_mb",
                serverDetail.getMemorySizeMb(),
                request.getMemorySizeMb()
        );
        addChange(
                changes,
                "server.virtualization_platform",
                serverDetail.getVirtualizationPlatform(),
                request.getVirtualizationPlatform()
        );

        return changes;
    }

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
}
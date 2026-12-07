package com.seos.pmis.project.dto.response;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ProjectConfigurationItemResponse {

    /**
     * 프로젝트-CI 연결 ID
     */
    private Long id;

    /**
     * CI 정보
     */
    private ConfigurationItemResponse configurationItem;

    /**
     * 프로젝트-CI 연결 일시
     */
    private LocalDateTime createdAt;
}

package com.seos.pmis.project.controller;

import com.seos.common.response.ApiResponse;
import com.seos.pmis.project.dto.request.LinkConfigurationItemRequest;
import com.seos.pmis.project.dto.response.ProjectConfigurationItemResponse;
import com.seos.pmis.project.service.ProjectConfigurationItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(
        name = "Project Configuration Item",
        description = "프로젝트 Configuration Item 연결 관리 API"
)
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/projects/{projectId}/configuration-items")
public class ProjectConfigurationItemController {

    private final ProjectConfigurationItemService projectConfigurationItemService;

    /**
     * 프로젝트에 연결된 Configuration Item 목록 조회
     */
    @Operation(
            summary = "프로젝트 CI 목록 조회",
            description = "프로젝트에 연결된 Configuration Item 목록을 조회합니다."
    )
    @PreAuthorize("hasRole('USER')")
    @GetMapping
    public ApiResponse<List<ProjectConfigurationItemResponse>> getAll(
            @Parameter(description = "프로젝트 ID")
            @PathVariable Long projectId
    ) {

        return ApiResponse.success(
                projectConfigurationItemService.getAll(projectId)
        );
    }

    /**
     * 프로젝트에 Configuration Item 연결
     */
    @Operation(
            summary = "프로젝트 CI 연결",
            description = "Configuration Item을 프로젝트에 연결합니다."
    )
    @PreAuthorize("hasRole('PM')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ProjectConfigurationItemResponse> link(
            @Parameter(description = "프로젝트 ID")
            @PathVariable Long projectId,
            @Valid @RequestBody LinkConfigurationItemRequest request
    ) {

        return ApiResponse.success(
                "Configuration Item이 프로젝트에 연결되었습니다.",
                projectConfigurationItemService.link(projectId, request)
        );
    }

    /**
     * 프로젝트에서 Configuration Item 연결 해제
     */
    @Operation(
            summary = "프로젝트 CI 연결 해제",
            description = "프로젝트와 Configuration Item의 연결을 해제합니다."
    )
    @PreAuthorize("hasRole('PM')")
    @DeleteMapping("/{ciId}")
    public ApiResponse<Void> unlink(
            @Parameter(description = "프로젝트 ID")
            @PathVariable Long projectId,
            @Parameter(description = "Configuration Item ID")
            @PathVariable Long ciId
    ) {

        projectConfigurationItemService.unlink(projectId, ciId);

        return ApiResponse.success(
                "Configuration Item 연결이 해제되었습니다."
        );
    }
}

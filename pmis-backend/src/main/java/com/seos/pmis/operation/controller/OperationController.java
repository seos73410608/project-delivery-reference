
package com.seos.pmis.operation.controller;

import com.seos.common.response.ApiResponse;
import com.seos.pmis.operation.dto.request.OperationCreateRequest;
import com.seos.pmis.operation.dto.request.OperationParticipantCloseRequest;
import com.seos.pmis.operation.dto.request.OperationParticipantCreateRequest;
import com.seos.pmis.operation.dto.request.OperationParticipantPrimaryChangeRequest;
import com.seos.pmis.operation.dto.request.OperationStatusChangeRequest;
import com.seos.pmis.operation.dto.request.OperationUpdateRequest;
import com.seos.pmis.operation.dto.response.OperationParticipantResponse;
import com.seos.pmis.operation.dto.response.OperationResponse;
import com.seos.pmis.operation.service.OperationParticipantService;
import com.seos.pmis.operation.service.OperationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Tag(
        name = "Operation",
        description = "운영 서비스 관리 API"
)
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/operations")
public class OperationController {

    private final OperationService operationService;
    private final OperationParticipantService participantService;

    /**
     * 운영 서비스 생성
     */
    @Operation(
            summary = "운영 서비스 생성",
            description = "새로운 운영 서비스를 생성합니다."
    )
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<OperationResponse> create(
            @Valid @RequestBody OperationCreateRequest request
    ) {
        return ApiResponse.success(
                "운영 서비스가 생성되었습니다.",
                operationService.createResponse(
                        request.getOperationCode(),
                        request.getOperationName(),
                        request.getOperationType(),
                        request.getManagerUserId(),
                        request.getDescription(),
                        request.getEffectiveFrom(),
                        request.getEffectiveTo()
                )
        );
    }

    /**
     * 운영 코드 기준 운영 서비스 조회
     */
    @Operation(
            summary = "운영 코드 기준 조회",
            description = "운영 코드로 운영 서비스 정보를 조회합니다."
    )
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/by-code/{operationCode}")
    public ApiResponse<OperationResponse> findByCode(
            @PathVariable String operationCode
    ) {
        return ApiResponse.success(
                operationService.findResponseByCode(operationCode)
        );
    }

    /**
     * 운영 서비스 상세 조회
     */
    @Operation(
            summary = "운영 서비스 상세 조회",
            description = "ID를 이용하여 운영 서비스 정보를 조회합니다."
    )
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/{id}")
    public ApiResponse<OperationResponse> getDetail(
            @PathVariable Long id
    ) {
        return ApiResponse.success(
                operationService.getDetailResponse(id)
        );
    }

    /**
     * 인계 대상 참여자 목록 조회
     */
    @Operation(
            summary = "인계 대상 참여자 조회",
            description = "운영 서비스의 OPERATOR 및 SERVICE_PROVIDER 참여자를 조회합니다. "
                    + "예정일을 지정하면 해당 날짜에 유효한 참여자만 반환합니다."
    )
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/{id}/participants")
    public ApiResponse<List<OperationParticipantResponse>> findHandoverEligibleParticipants(
            @PathVariable Long id,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate plannedHandoverDate
    ) {
        return ApiResponse.success(
                participantService.findHandoverEligibleParticipants(
                        id,
                        plannedHandoverDate
                )
        );
    }

    /**
     * 전체 참여자 이력 조회
     */
    @Operation(
            summary = "전체 참여자 이력 조회",
            description = "역할 및 대표 여부 순서로 전체 참여자 이력을 조회합니다."
    )
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/{id}/participants/all")
    public ApiResponse<List<OperationParticipantResponse>> getParticipants(
            @PathVariable Long id
    ) {
        return ApiResponse.success(
                participantService.getParticipants(id)
        );
    }

    /**
     * 참여자 등록
     */
    @Operation(
            summary = "운영 참여자 등록",
            description = "운영 서비스에 회사 또는 조직 참여자를 등록합니다."
    )
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/participants")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<OperationParticipantResponse> createParticipant(
            @PathVariable Long id,
            @Valid @RequestBody OperationParticipantCreateRequest request
    ) {
        return ApiResponse.success(
                "운영 참여자가 등록되었습니다.",
                participantService.createParticipant(id, request)
        );
    }

    /**
     * 대표 참여자 변경
     */
    @Operation(
            summary = "대표 참여자 변경",
            description = "동일 역할의 대표 참여자를 변경하거나 해제합니다."
    )
    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/participants/{participantId}/primary")
    public ApiResponse<OperationParticipantResponse> changeParticipantPrimary(
            @PathVariable Long id,
            @PathVariable Long participantId,
            @Valid @RequestBody OperationParticipantPrimaryChangeRequest request
    ) {
        return ApiResponse.success(
                "대표 참여자 여부가 변경되었습니다.",
                participantService.changePrimary(id, participantId, request)
        );
    }

    /**
     * 참여 종료
     */
    @Operation(
            summary = "운영 참여 종료",
            description = "참여자의 유효 종료일을 지정하여 참여를 종료합니다."
    )
    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/participants/{participantId}/close")
    public ApiResponse<OperationParticipantResponse> closeParticipant(
            @PathVariable Long id,
            @PathVariable Long participantId,
            @Valid @RequestBody OperationParticipantCloseRequest request
    ) {
        return ApiResponse.success(
                "운영 참여가 종료되었습니다.",
                participantService.closeParticipant(id, participantId, request)
        );
    }

    /**
     * 전체 운영 서비스 조회
     */
    @Operation(
            summary = "전체 운영 서비스 조회",
            description = "등록된 전체 운영 서비스 목록을 조회합니다."
    )
    @PreAuthorize("hasRole('USER')")
    @GetMapping
    public ApiResponse<List<OperationResponse>> findAll() {
        return ApiResponse.success(
                operationService.findAllResponses()
        );
    }

    /**
     * 운영 서비스 정보 수정
     */
    @Operation(
            summary = "운영 서비스 수정",
            description = "운영 서비스의 이름, 유형, 담당자, 설명 및 적용 기간을 수정합니다."
    )
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ApiResponse<OperationResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody OperationUpdateRequest request
    ) {
        return ApiResponse.success(
                "운영 서비스가 수정되었습니다.",
                operationService.updateResponse(
                        id,
                        request.getOperationName(),
                        request.getOperationType(),
                        request.getManagerUserId(),
                        request.getDescription(),
                        request.getEffectiveFrom(),
                        request.getEffectiveTo()
                )
        );
    }

    /**
     * 운영 서비스 상태 변경
     */
    @Operation(
            summary = "운영 서비스 상태 변경",
            description = "운영 서비스의 상태를 변경합니다."
    )
    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ApiResponse<OperationResponse> changeStatus(
            @PathVariable Long id,
            @Valid @RequestBody OperationStatusChangeRequest request
    ) {
        return ApiResponse.success(
                "운영 서비스 상태가 변경되었습니다.",
                operationService.changeStatusResponse(
                        id,
                        request.getStatus()
                )
        );
    }
}

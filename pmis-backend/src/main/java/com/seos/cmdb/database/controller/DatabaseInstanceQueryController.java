
package com.seos.cmdb.database.controller;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.service.DatabaseInstanceQueryService;
import com.seos.common.exception.BusinessException;
import com.seos.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/database-instances")
@RequiredArgsConstructor
public class DatabaseInstanceQueryController {

    private final DatabaseInstanceQueryService databaseInstanceQueryService;

    /**
     * 데이터베이스 인스턴스 목록 조회 및 조건 검색
     */
    @GetMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<List<DatabaseInstanceResponse>>> findAll(
            @RequestParam(required = false) CiEnvironment environment,
            @RequestParam(required = false) DatabaseStatus status,
            @RequestParam(required = false) String keyword
    ) {

        List<DatabaseInstanceResponse> response;

        if (environment != null) {
            response = databaseInstanceQueryService.findByEnvironment(environment);
        } else if (status != null) {
            response = databaseInstanceQueryService.findByStatus(status);
        } else if (keyword != null && !keyword.isBlank()) {
            response = databaseInstanceQueryService.searchByInstanceName(keyword);
        } else {
            response = databaseInstanceQueryService.findAll();
        }

        return ResponseEntity.ok(
                ApiResponse.success(
                        "데이터베이스 인스턴스 목록을 조회했습니다.",
                        response
                )
        );
    }

    /**
     * 데이터베이스 인스턴스 상세 조회
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<DatabaseInstanceResponse>> findById(
            @PathVariable Long id
    ) {

        DatabaseInstanceResponse response =
                databaseInstanceQueryService.findById(id)
                        .orElseThrow(() -> new BusinessException(
                                com.seos.cmdb.database.exception.DatabaseErrorCode
                                        .DATABASE_INSTANCE_NOT_FOUND
                        ));

        return ResponseEntity.ok(
                ApiResponse.success(
                        "데이터베이스 인스턴스를 조회했습니다.",
                        response
                )
        );
    }

    /**
     * CI 기준 데이터베이스 인스턴스 조회
     */
    @GetMapping("/ci/{ciId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<DatabaseInstanceResponse>> findByConfigurationItemId(
            @PathVariable Long ciId
    ) {

        DatabaseInstanceResponse response =
                databaseInstanceQueryService.findByConfigurationItemId(ciId)
                        .orElseThrow(() -> new BusinessException(
                                com.seos.cmdb.database.exception.DatabaseErrorCode
                                        .DATABASE_INSTANCE_NOT_FOUND
                        ));

        return ResponseEntity.ok(
                ApiResponse.success(
                        "CI에 연결된 데이터베이스 인스턴스를 조회했습니다.",
                        response
                )
        );
    }
}

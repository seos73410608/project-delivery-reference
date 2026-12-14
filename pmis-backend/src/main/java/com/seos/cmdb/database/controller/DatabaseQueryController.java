package com.seos.cmdb.database.controller;

import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.service.DatabaseQueryService;
import com.seos.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class DatabaseQueryController {

    private final DatabaseQueryService databaseQueryService;

    /**
     * 전체 및 조건별 데이터베이스 조회
     */
    @GetMapping("/api/databases")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<List<DatabaseResponse>>> search(
            @RequestParam(required = false) Long databaseInstanceId,
            @RequestParam(required = false) DatabaseImportance importance,
            @RequestParam(required = false) DatabaseStatus status,
            @RequestParam(required = false) String keyword
    ) {
        List<DatabaseResponse> response = databaseQueryService.search(
                databaseInstanceId,
                importance,
                status,
                keyword
        );

        return ResponseEntity.ok(
                ApiResponse.success("데이터베이스 목록을 조회했습니다.", response)
        );
    }

    /**
     * ID 기준 데이터베이스 단건 조회
     */
    @GetMapping("/api/databases/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<DatabaseResponse>> findById(
            @PathVariable Long id
    ) {
        DatabaseResponse response = databaseQueryService.findById(id);

        return ResponseEntity.ok(
                ApiResponse.success("데이터베이스를 조회했습니다.", response)
        );
    }

    /**
     * 데이터베이스 인스턴스별 데이터베이스 조회
     */
    @GetMapping("/api/database-instances/{instanceId}/databases")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<List<DatabaseResponse>>> findByDatabaseInstanceId(
            @PathVariable Long instanceId
    ) {
        List<DatabaseResponse> response =
                databaseQueryService.findByDatabaseInstanceId(instanceId);

        return ResponseEntity.ok(
                ApiResponse.success("인스턴스별 데이터베이스 목록을 조회했습니다.", response)
        );
    }
}
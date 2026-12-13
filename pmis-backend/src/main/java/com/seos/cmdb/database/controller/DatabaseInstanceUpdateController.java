package com.seos.cmdb.database.controller;

import com.seos.cmdb.database.dto.request.UpdateDatabaseInstanceRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.service.DatabaseInstanceUpdateService;
import com.seos.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/database-instances")
@RequiredArgsConstructor
public class DatabaseInstanceUpdateController {

    private final DatabaseInstanceUpdateService databaseInstanceUpdateService;

    /**
     * 데이터베이스 인스턴스 정보 수정
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('PM')")
    public ResponseEntity<ApiResponse<DatabaseInstanceResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDatabaseInstanceRequest request
    ) {
        DatabaseInstanceResponse response =
                databaseInstanceUpdateService.update(id, request);

        return ResponseEntity.ok(
                ApiResponse.success(
                        "데이터베이스 인스턴스 정보를 수정했습니다.",
                        response
                )
        );
    }
}
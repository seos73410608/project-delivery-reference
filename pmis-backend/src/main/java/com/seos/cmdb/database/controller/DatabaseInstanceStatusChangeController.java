
package com.seos.cmdb.database.controller;

import com.seos.cmdb.database.dto.request.ChangeDatabaseStatusRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.service.DatabaseInstanceStatusChangeService;
import com.seos.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/database-instances")
public class DatabaseInstanceStatusChangeController {

    private final DatabaseInstanceStatusChangeService databaseInstanceStatusChangeService;

    /**
     * 데이터베이스 인스턴스 상태 변경
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('PM')")
    public ResponseEntity<ApiResponse<DatabaseInstanceResponse>> changeStatus(
            @PathVariable Long id,
            @Valid @RequestBody ChangeDatabaseStatusRequest request
    ) {
        DatabaseInstanceResponse response =
                databaseInstanceStatusChangeService.changeStatus(id, request);

        return ResponseEntity.ok(
                ApiResponse.success("데이터베이스 인스턴스 상태를 변경했습니다.", response)
        );
    }
}

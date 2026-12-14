package com.seos.cmdb.database.controller;

import com.seos.cmdb.database.dto.request.UpdateDatabaseRequest;
import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.service.DatabaseUpdateService;
import com.seos.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/databases")
public class DatabaseUpdateController {

    private final DatabaseUpdateService databaseUpdateService;

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('PM')")
    public ResponseEntity<ApiResponse<DatabaseResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDatabaseRequest request
    ) {
        DatabaseResponse response = databaseUpdateService.update(id, request);

        return ResponseEntity.ok(
                ApiResponse.success("데이터베이스 정보를 수정했습니다.", response)
        );
    }
}
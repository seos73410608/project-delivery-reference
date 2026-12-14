package com.seos.cmdb.database.controller;

import com.seos.cmdb.database.dto.request.CreateDatabaseRequest;
import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.service.DatabaseRegistrationService;
import com.seos.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/database-instances/{instanceId}/databases")
@RequiredArgsConstructor
public class DatabaseRegistrationController {

    private final DatabaseRegistrationService databaseRegistrationService;

    @PostMapping
    @PreAuthorize("hasRole('PM')")
    public ResponseEntity<ApiResponse<DatabaseResponse>> register(
            @PathVariable Long instanceId,
            @Valid @RequestBody CreateDatabaseRequest request
    ) {
        DatabaseResponse response = databaseRegistrationService.register(instanceId, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("데이터베이스를 등록했습니다.", response));
    }
}

package com.seos.cmdb.database.controller;

import com.seos.cmdb.database.dto.request.CreateDatabaseInstanceRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceRegistrationResponse;
import com.seos.cmdb.database.service.DatabaseInstanceRegistrationService;
import com.seos.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/database-instances")
@RequiredArgsConstructor
public class DatabaseInstanceRegistrationController {

    private final DatabaseInstanceRegistrationService databaseInstanceRegistrationService;

    /**
     * 데이터베이스 인스턴스 등록
     */
    @PostMapping
    @PreAuthorize("hasRole('PM')")
    public ResponseEntity<ApiResponse<DatabaseInstanceRegistrationResponse>> register(
            @Valid @RequestBody CreateDatabaseInstanceRequest request) {

        DatabaseInstanceRegistrationResponse response = databaseInstanceRegistrationService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "데이터베이스 인스턴스가 등록되었습니다.",
                        response));
    }
}

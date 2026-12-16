
package com.seos.cmdb.network.controller;

import com.seos.cmdb.network.dto.request.CreateNetworkRequest;
import com.seos.cmdb.network.dto.response.NetworkRegistrationResponse;
import com.seos.cmdb.network.service.NetworkRegistrationService;
import com.seos.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/networks")
@RequiredArgsConstructor
public class NetworkRegistrationController {

    private final NetworkRegistrationService networkRegistrationService;

    /**
     * Network 장비 등록
     */
    @PostMapping
    @PreAuthorize("hasRole('PM')")
    public ResponseEntity<ApiResponse<NetworkRegistrationResponse>> register(
            @Valid @RequestBody CreateNetworkRequest request
    ) {
        NetworkRegistrationResponse response =
                networkRegistrationService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Network 장비가 등록되었습니다.",
                        response
                ));
    }
}

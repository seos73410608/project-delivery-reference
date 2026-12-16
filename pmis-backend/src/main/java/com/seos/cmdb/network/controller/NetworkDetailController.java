
package com.seos.cmdb.network.controller;

import com.seos.cmdb.network.dto.response.NetworkRegistrationResponse;
import com.seos.cmdb.network.service.NetworkDetailQueryService;
import com.seos.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/configuration-items")
@RequiredArgsConstructor
public class NetworkDetailController {

    private final NetworkDetailQueryService networkDetailQueryService;

    /**
     * CI ID로 네트워크 상세정보 조회
     */
    @GetMapping("/{ciId}/network-detail")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<NetworkRegistrationResponse>> getNetworkDetail(
            @PathVariable Long ciId
    ) {
        NetworkRegistrationResponse response =
                networkDetailQueryService.getNetworkDetail(ciId);

        return ResponseEntity.ok(
                ApiResponse.success(
                        "네트워크 상세정보를 조회했습니다.",
                        response
                )
        );
    }
}

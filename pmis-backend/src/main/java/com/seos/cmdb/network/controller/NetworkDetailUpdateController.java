
package com.seos.cmdb.network.controller;

import com.seos.cmdb.network.dto.request.UpdateNetworkDetailRequest;
import com.seos.cmdb.network.dto.response.NetworkRegistrationResponse;
import com.seos.cmdb.network.service.NetworkDetailUpdateService;
import com.seos.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/configuration-items")
public class NetworkDetailUpdateController {

    private final NetworkDetailUpdateService networkDetailUpdateService;

    /**
     * 네트워크 상세정보 전체 수정
     */
    @PutMapping("/{ciId}/network-detail")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<NetworkRegistrationResponse>> updateNetworkDetail(
            @PathVariable Long ciId,
            @Valid @RequestBody UpdateNetworkDetailRequest request
    ) {
        NetworkRegistrationResponse response =
                networkDetailUpdateService.updateNetworkDetail(ciId, request);

        return ResponseEntity.ok(
                ApiResponse.success("네트워크 상세정보가 수정되었습니다.", response)
        );
    }
}

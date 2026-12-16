
package com.seos.cmdb.network.dto.request;

import com.seos.cmdb.ci.entity.CiEnvironment;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
public class CreateNetworkRequest {

    // CI 공통 정보
    @NotBlank(message = "CI 이름은 필수입니다.")
    @Size(max = 200, message = "CI 이름은 200자 이하입니다.")
    private String ciName;

    @NotNull(message = "CI 유형은 필수입니다.")
    private Long ciTypeId;

    private CiEnvironment environment;

    private Long managerId;

    @Size(max = 200, message = "위치는 200자 이하입니다.")
    private String location;

    @Size(max = 5000, message = "CI 설명은 5000자 이하입니다.")
    private String description;

    // Network 공통 상세정보
    @NotBlank(message = "호스트명은 필수입니다.")
    @Size(max = 200, message = "호스트명은 200자 이하입니다.")
    private String hostname;

    @Size(max = 100, message = "제조사는 100자 이하입니다.")
    private String manufacturer;

    @Size(max = 100, message = "모델명은 100자 이하입니다.")
    private String modelName;

    @Size(max = 100, message = "관리 IP는 100자 이하입니다.")
    private String managementIp;

    @Size(max = 100, message = "시리얼 번호는 100자 이하입니다.")
    private String serialNumber;

    @Size(max = 100, message = "펌웨어 버전은 100자 이하입니다.")
    private String firmwareVersion;

    @Size(max = 200, message = "설치 위치는 200자 이하입니다.")
    private String installationLocation;

    // Switch 상세정보
    @Size(max = 30, message = "스위치 계층은 30자 이하입니다.")
    private String switchLayer;

    @Positive(message = "포트 수는 양수여야 합니다.")
    private Integer portCount;

    private Boolean poeSupported;
    private Boolean vlanSupported;
    private Boolean stackingSupported;

    // Router 상세정보
    @Size(max = 50, message = "라우팅 유형은 50자 이하입니다.")
    private String routingType;

    private List<String> routingProtocols;

    @PositiveOrZero(message = "WAN 인터페이스 수는 0 이상이어야 합니다.")
    private Integer wanInterfaceCount;

    @PositiveOrZero(message = "LAN 인터페이스 수는 0 이상이어야 합니다.")
    private Integer lanInterfaceCount;

    private Boolean routerHaSupported;

    // Firewall 상세정보
    @Size(max = 50, message = "방화벽 유형은 50자 이하입니다.")
    private String firewallType;

    @DecimalMin(value = "0.0", inclusive = false, message = "처리량은 0보다 커야 합니다.")
    private BigDecimal throughputMbps;

    private Boolean vpnSupported;
    private Boolean ipsSupported;
    private Boolean firewallHaSupported;
}

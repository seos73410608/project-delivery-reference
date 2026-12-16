
package com.seos.cmdb.network.dto.response;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class NetworkRegistrationResponse {

    private ConfigurationItemResponse configurationItem;

    private NetworkDetailResponse networkDetail;

    private SwitchDetailResponse switchDetail;

    private RouterDetailResponse routerDetail;

    private FirewallDetailResponse firewallDetail;

    @Getter
    @Builder
    public static class NetworkDetailResponse {

        private String hostname;
        private String manufacturer;
        private String modelName;
        private String managementIp;
        private String serialNumber;
        private String firmwareVersion;
        private String installationLocation;
    }

    @Getter
    @Builder
    public static class SwitchDetailResponse {

        private String switchLayer;
        private Integer portCount;
        private Boolean poeSupported;
        private Boolean vlanSupported;
        private Boolean stackingSupported;
    }

    @Getter
    @Builder
    public static class RouterDetailResponse {

        private String routingType;
        private List<String> routingProtocols;
        private Integer wanInterfaceCount;
        private Integer lanInterfaceCount;
        private Boolean haSupported;
    }

    @Getter
    @Builder
    public static class FirewallDetailResponse {

        private String firewallType;
        private BigDecimal throughputMbps;
        private Boolean vpnSupported;
        private Boolean ipsSupported;
        private Boolean haSupported;
    }
}

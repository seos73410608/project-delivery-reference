
package com.seos.cmdb.network.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.CiType;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.mapper.ConfigurationItemMapper;
import com.seos.cmdb.ci.service.ConfigurationItemCreationService;
import com.seos.cmdb.ci.service.ConfigurationItemValidationService;
import com.seos.cmdb.network.dto.request.CreateNetworkRequest;
import com.seos.cmdb.network.dto.response.NetworkRegistrationResponse;
import com.seos.cmdb.network.entity.FirewallDetail;
import com.seos.cmdb.network.entity.NetworkDetail;
import com.seos.cmdb.network.entity.RouterDetail;
import com.seos.cmdb.network.entity.SwitchDetail;
import com.seos.cmdb.network.exception.NetworkErrorCode;
import com.seos.cmdb.network.repository.FirewallDetailRepository;
import com.seos.cmdb.network.repository.NetworkDetailRepository;
import com.seos.cmdb.network.repository.RouterDetailRepository;
import com.seos.cmdb.network.repository.SwitchDetailRepository;
import com.seos.common.exception.BusinessException;
import com.seos.pmis.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NetworkRegistrationService {

    private static final String SWITCH = "SWITCH";
    private static final String ROUTER = "ROUTER";
    private static final String FIREWALL = "FIREWALL";

    private final ConfigurationItemCreationService configurationItemCreationService;
    private final ConfigurationItemValidationService configurationItemValidationService;
    private final ConfigurationItemMapper configurationItemMapper;
    private final NetworkDetailRepository networkDetailRepository;
    private final SwitchDetailRepository switchDetailRepository;
    private final RouterDetailRepository routerDetailRepository;
    private final FirewallDetailRepository firewallDetailRepository;

    /**
     * Network 장비 등록
     */
    @Transactional
    public NetworkRegistrationResponse register(CreateNetworkRequest request) {

        // 1. CI 유형 검증
        CiType ciType =
                configurationItemValidationService.resolveAssignableCiType(
                        request.getCiTypeId()
                );

        String ciTypeCode = ciType.getCode();

        if (!SWITCH.equals(ciTypeCode)
                && !ROUTER.equals(ciTypeCode)
                && !FIREWALL.equals(ciTypeCode)) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_CI_TYPE_REQUIRED
            );
        }

        // 2. 유형별 상세정보 검증
        validateDetail(request, ciTypeCode);

        // 3. 담당자 검증
        User manager =
                configurationItemValidationService.resolveManager(
                        request.getManagerId()
                );

        // 4. 최초 생성 이력 데이터 구성
        Map<String, Object[]> creationAttributes =
                createNetworkCreationAttributes(request, ciTypeCode);

        // 5. 공통 CI 생성 및 CREATED 이력 기록
        ConfigurationItem configurationItem =
                configurationItemCreationService.create(
                        request.getCiName(),
                        ciType,
                        request.getEnvironment(),
                        manager,
                        request.getLocation(),
                        request.getDescription(),
                        creationAttributes
                );

        // 6. Network 공통 상세정보 생성
        NetworkDetail networkDetail =
                networkDetailRepository.save(
                        NetworkDetail.builder()
                                .configurationItem(configurationItem)
                                .hostname(request.getHostname())
                                .manufacturer(request.getManufacturer())
                                .modelName(request.getModelName())
                                .managementIp(request.getManagementIp())
                                .serialNumber(request.getSerialNumber())
                                .firmwareVersion(request.getFirmwareVersion())
                                .installationLocation(request.getInstallationLocation())
                                .build()
                );

        // 7. CI 유형에 맞는 상세정보 하나만 생성
        SwitchDetail switchDetail = null;
        RouterDetail routerDetail = null;
        FirewallDetail firewallDetail = null;

        if (SWITCH.equals(ciTypeCode)) {
            switchDetail = switchDetailRepository.save(
                    SwitchDetail.builder()
                            .networkDetail(networkDetail)
                            .switchLayer(request.getSwitchLayer())
                            .portCount(request.getPortCount())
                            .poeSupported(Boolean.TRUE.equals(request.getPoeSupported()))
                            .vlanSupported(Boolean.TRUE.equals(request.getVlanSupported()))
                            .stackingSupported(Boolean.TRUE.equals(request.getStackingSupported()))
                            .build()
            );
        } else if (ROUTER.equals(ciTypeCode)) {
            routerDetail = routerDetailRepository.save(
                    RouterDetail.builder()
                            .networkDetail(networkDetail)
                            .routingType(request.getRoutingType())
                            .routingProtocols(
                                    request.getRoutingProtocols() == null
                                            ? List.of()
                                            : request.getRoutingProtocols()
                            )
                            .wanInterfaceCount(request.getWanInterfaceCount())
                            .lanInterfaceCount(request.getLanInterfaceCount())
                            .haSupported(Boolean.TRUE.equals(request.getRouterHaSupported()))
                            .build()
            );
        } else {
            firewallDetail = firewallDetailRepository.save(
                    FirewallDetail.builder()
                            .networkDetail(networkDetail)
                            .firewallType(request.getFirewallType())
                            .throughputMbps(request.getThroughputMbps())
                            .vpnSupported(Boolean.TRUE.equals(request.getVpnSupported()))
                            .ipsSupported(Boolean.TRUE.equals(request.getIpsSupported()))
                            .haSupported(Boolean.TRUE.equals(request.getFirewallHaSupported()))
                            .build()
            );
        }

        // 8. 통합 응답 반환
        ConfigurationItemResponse ciResponse =
                configurationItemMapper.toResponse(configurationItem);

        return NetworkRegistrationResponse.builder()
                .configurationItem(ciResponse)
                .networkDetail(
                        NetworkRegistrationResponse.NetworkDetailResponse.builder()
                                .hostname(networkDetail.getHostname())
                                .manufacturer(networkDetail.getManufacturer())
                                .modelName(networkDetail.getModelName())
                                .managementIp(networkDetail.getManagementIp())
                                .serialNumber(networkDetail.getSerialNumber())
                                .firmwareVersion(networkDetail.getFirmwareVersion())
                                .installationLocation(networkDetail.getInstallationLocation())
                                .build()
                )
                .switchDetail(switchDetail == null ? null :
                        NetworkRegistrationResponse.SwitchDetailResponse.builder()
                                .switchLayer(switchDetail.getSwitchLayer())
                                .portCount(switchDetail.getPortCount())
                                .poeSupported(switchDetail.getPoeSupported())
                                .vlanSupported(switchDetail.getVlanSupported())
                                .stackingSupported(switchDetail.getStackingSupported())
                                .build()
                )
                .routerDetail(routerDetail == null ? null :
                        NetworkRegistrationResponse.RouterDetailResponse.builder()
                                .routingType(routerDetail.getRoutingType())
                                .routingProtocols(routerDetail.getRoutingProtocols())
                                .wanInterfaceCount(routerDetail.getWanInterfaceCount())
                                .lanInterfaceCount(routerDetail.getLanInterfaceCount())
                                .haSupported(routerDetail.getHaSupported())
                                .build()
                )
                .firewallDetail(firewallDetail == null ? null :
                        NetworkRegistrationResponse.FirewallDetailResponse.builder()
                                .firewallType(firewallDetail.getFirewallType())
                                .throughputMbps(firewallDetail.getThroughputMbps())
                                .vpnSupported(firewallDetail.getVpnSupported())
                                .ipsSupported(firewallDetail.getIpsSupported())
                                .haSupported(firewallDetail.getHaSupported())
                                .build()
                )
                .build();
    }

    private void validateDetail(
            CreateNetworkRequest request,
            String ciTypeCode
    ) {
        boolean valid;

        if (SWITCH.equals(ciTypeCode)) {
            valid = request.getSwitchLayer() != null
                    && !request.getSwitchLayer().isBlank()
                    && request.getPortCount() != null
                    && request.getPortCount() > 0
                    && !hasRouterDetails(request)
                    && !hasFirewallDetails(request);
        } else if (ROUTER.equals(ciTypeCode)) {
            valid = request.getRoutingType() != null
                    && !request.getRoutingType().isBlank()
                    && request.getWanInterfaceCount() != null
                    && request.getLanInterfaceCount() != null
                    && !hasSwitchDetails(request)
                    && !hasFirewallDetails(request);
        } else {
            valid = request.getFirewallType() != null
                    && !request.getFirewallType().isBlank()
                    && !hasSwitchDetails(request)
                    && !hasRouterDetails(request);
        }

        if (!valid) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_DETAIL_REQUIRED
            );
        }
    }

    private boolean hasSwitchDetails(CreateNetworkRequest request) {
        return request.getSwitchLayer() != null
                || request.getPortCount() != null
                || request.getPoeSupported() != null
                || request.getVlanSupported() != null
                || request.getStackingSupported() != null;
    }

    private boolean hasRouterDetails(CreateNetworkRequest request) {
        return request.getRoutingType() != null
                || request.getRoutingProtocols() != null
                || request.getWanInterfaceCount() != null
                || request.getLanInterfaceCount() != null
                || request.getRouterHaSupported() != null;
    }

    private boolean hasFirewallDetails(CreateNetworkRequest request) {
        return request.getFirewallType() != null
                || request.getThroughputMbps() != null
                || request.getVpnSupported() != null
                || request.getIpsSupported() != null
                || request.getFirewallHaSupported() != null;
    }

    private Map<String, Object[]> createNetworkCreationAttributes(
            CreateNetworkRequest request,
            String ciTypeCode
    ) {
        Map<String, Object[]> changes = new LinkedHashMap<>();

        addCreationAttribute(changes, "network.hostname", request.getHostname());
        addCreationAttribute(changes, "network.manufacturer", request.getManufacturer());
        addCreationAttribute(changes, "network.model_name", request.getModelName());
        addCreationAttribute(changes, "network.management_ip", request.getManagementIp());
        addCreationAttribute(changes, "network.serial_number", request.getSerialNumber());
        addCreationAttribute(changes, "network.firmware_version", request.getFirmwareVersion());
        addCreationAttribute(changes, "network.installation_location", request.getInstallationLocation());

        if (SWITCH.equals(ciTypeCode)) {
            addCreationAttribute(changes, "network.switch_layer", request.getSwitchLayer());
            addCreationAttribute(changes, "network.port_count", request.getPortCount());
            addCreationAttribute(changes, "network.poe_supported", Boolean.TRUE.equals(request.getPoeSupported()));
            addCreationAttribute(changes, "network.vlan_supported", Boolean.TRUE.equals(request.getVlanSupported()));
            addCreationAttribute(changes, "network.stacking_supported", Boolean.TRUE.equals(request.getStackingSupported()));
        } else if (ROUTER.equals(ciTypeCode)) {
            addCreationAttribute(changes, "network.routing_type", request.getRoutingType());
            addCreationAttribute(changes, "network.routing_protocols",
                    request.getRoutingProtocols() == null ? List.of() : request.getRoutingProtocols());
            addCreationAttribute(changes, "network.wan_interface_count", request.getWanInterfaceCount());
            addCreationAttribute(changes, "network.lan_interface_count", request.getLanInterfaceCount());
            addCreationAttribute(changes, "network.router_ha_supported", Boolean.TRUE.equals(request.getRouterHaSupported()));
        } else {
            addCreationAttribute(changes, "network.firewall_type", request.getFirewallType());
            addCreationAttribute(changes, "network.throughput_mbps", request.getThroughputMbps());
            addCreationAttribute(changes, "network.vpn_supported", Boolean.TRUE.equals(request.getVpnSupported()));
            addCreationAttribute(changes, "network.ips_supported", Boolean.TRUE.equals(request.getIpsSupported()));
            addCreationAttribute(changes, "network.firewall_ha_supported", Boolean.TRUE.equals(request.getFirewallHaSupported()));
        }

        return changes;
    }

    private void addCreationAttribute(
            Map<String, Object[]> changes,
            String key,
            Object value
    ) {
        changes.put(key, new Object[]{null, value});
    }
}

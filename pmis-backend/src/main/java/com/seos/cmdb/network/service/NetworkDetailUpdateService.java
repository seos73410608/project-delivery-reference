
package com.seos.cmdb.network.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.mapper.ConfigurationItemMapper;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.cmdb.ci.service.CiChangeHistoryService;
import com.seos.cmdb.network.dto.request.UpdateNetworkDetailRequest;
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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional
public class NetworkDetailUpdateService {

    private static final String SWITCH = "SWITCH";
    private static final String ROUTER = "ROUTER";
    private static final String FIREWALL = "FIREWALL";

    private final ConfigurationItemRepository configurationItemRepository;
    private final ConfigurationItemMapper configurationItemMapper;
    private final CiChangeHistoryService ciChangeHistoryService;

    private final NetworkDetailRepository networkDetailRepository;
    private final SwitchDetailRepository switchDetailRepository;
    private final RouterDetailRepository routerDetailRepository;
    private final FirewallDetailRepository firewallDetailRepository;

    /**
     * 네트워크 상세정보 전체 수정
     */
    public NetworkRegistrationResponse updateNetworkDetail(
            Long ciId,
            UpdateNetworkDetailRequest request
    ) {
        // 1. CI 존재 여부 확인
        ConfigurationItem configurationItem =
                configurationItemRepository.findById(ciId)
                        .orElseThrow(() -> new BusinessException(
                                NetworkErrorCode.NETWORK_CI_NOT_FOUND
                        ));

        // 2. Network CI 유형 확인
        String ciTypeCode = configurationItem.getCiType().getCode();

        if (!isNetworkType(ciTypeCode)) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_CI_TYPE_REQUIRED
            );
        }

        // 3. Network 공통 상세정보 조회
        NetworkDetail networkDetail =
                networkDetailRepository.findByConfigurationItemId(ciId)
                        .orElseThrow(() -> new BusinessException(
                                NetworkErrorCode.NETWORK_DETAIL_NOT_FOUND
                        ));

        // 4. 유형별 상세정보 존재 여부 및 정합성 확인
        boolean hasSwitch =
                switchDetailRepository.existsByNetworkDetailId(networkDetail.getId());
        boolean hasRouter =
                routerDetailRepository.existsByNetworkDetailId(networkDetail.getId());
        boolean hasFirewall =
                firewallDetailRepository.existsByNetworkDetailId(networkDetail.getId());

        validateSubtype(ciTypeCode, hasSwitch, hasRouter, hasFirewall);

        // 5. 변경 전 값 수집
        Map<String, Object[]> changes =
                collectCommonChanges(networkDetail, request);

        // 6. 공통 상세정보 수정
        networkDetail.updateDetails(
                request.getHostname(),
                request.getManufacturer(),
                request.getModelName(),
                request.getManagementIp(),
                request.getSerialNumber(),
                request.getFirmwareVersion(),
                request.getInstallationLocation()
        );

        // 7. CI 유형별 상세정보 수정
        SwitchDetail switchDetail = null;
        RouterDetail routerDetail = null;
        FirewallDetail firewallDetail = null;

        switch (ciTypeCode) {
            case SWITCH -> {
                validateSwitchRequest(request);

                switchDetail = switchDetailRepository
                        .findByNetworkDetailId(networkDetail.getId())
                        .orElseThrow(() -> new BusinessException(
                                NetworkErrorCode.NETWORK_DETAIL_REQUIRED
                        ));

                collectSwitchChanges(changes, switchDetail, request);

                switchDetail.updateDetails(
                        request.getSwitchLayer(),
                        request.getPortCount(),
                        Boolean.TRUE.equals(request.getPoeSupported()),
                        Boolean.TRUE.equals(request.getVlanSupported()),
                        Boolean.TRUE.equals(request.getStackingSupported())
                );
            }
            case ROUTER -> {
                validateRouterRequest(request);

                routerDetail = routerDetailRepository
                        .findByNetworkDetailId(networkDetail.getId())
                        .orElseThrow(() -> new BusinessException(
                                NetworkErrorCode.NETWORK_DETAIL_REQUIRED
                        ));

                collectRouterChanges(changes, routerDetail, request);

                routerDetail.updateDetails(
                        request.getRoutingType(),
                        request.getRoutingProtocols() == null
                                ? List.of()
                                : request.getRoutingProtocols(),
                        request.getWanInterfaceCount() == null
                                ? 0
                                : request.getWanInterfaceCount(),
                        request.getLanInterfaceCount() == null
                                ? 0
                                : request.getLanInterfaceCount(),
                        Boolean.TRUE.equals(request.getRouterHaSupported())
                );
            }
            case FIREWALL -> {
                validateFirewallRequest(request);

                firewallDetail = firewallDetailRepository
                        .findByNetworkDetailId(networkDetail.getId())
                        .orElseThrow(() -> new BusinessException(
                                NetworkErrorCode.NETWORK_DETAIL_REQUIRED
                        ));

                collectFirewallChanges(changes, firewallDetail, request);

                firewallDetail.updateDetails(
                        request.getFirewallType(),
                        request.getThroughputMbps(),
                        Boolean.TRUE.equals(request.getVpnSupported()),
                        Boolean.TRUE.equals(request.getIpsSupported()),
                        Boolean.TRUE.equals(request.getFirewallHaSupported())
                );
            }
            default -> throw new BusinessException(
                    NetworkErrorCode.NETWORK_CI_TYPE_REQUIRED
            );
        }

        // 8. 변경된 속성만 수정 이력 기록
        if (!changes.isEmpty()) {
            ciChangeHistoryService.recordUpdated(
                    configurationItem,
                    changes,
                    "네트워크 상세정보 수정"
            );
        }

        // 9. 공통 CI 응답 생성
        ConfigurationItemResponse ciResponse =
                configurationItemMapper.toResponse(configurationItem);

        // 10. 공통 상세정보 응답 생성
        NetworkRegistrationResponse.NetworkDetailResponse networkResponse =
                NetworkRegistrationResponse.NetworkDetailResponse.builder()
                        .hostname(networkDetail.getHostname())
                        .manufacturer(networkDetail.getManufacturer())
                        .modelName(networkDetail.getModelName())
                        .managementIp(networkDetail.getManagementIp())
                        .serialNumber(networkDetail.getSerialNumber())
                        .firmwareVersion(networkDetail.getFirmwareVersion())
                        .installationLocation(networkDetail.getInstallationLocation())
                        .build();

        // 11. 유형별 상세정보 응답 생성
        NetworkRegistrationResponse.NetworkRegistrationResponseBuilder response =
                NetworkRegistrationResponse.builder()
                        .configurationItem(ciResponse)
                        .networkDetail(networkResponse);

        if (switchDetail != null) {
            response.switchDetail(
                    NetworkRegistrationResponse.SwitchDetailResponse.builder()
                            .switchLayer(switchDetail.getSwitchLayer())
                            .portCount(switchDetail.getPortCount())
                            .poeSupported(switchDetail.getPoeSupported())
                            .vlanSupported(switchDetail.getVlanSupported())
                            .stackingSupported(switchDetail.getStackingSupported())
                            .build()
            );
        }

        if (routerDetail != null) {
            response.routerDetail(
                    NetworkRegistrationResponse.RouterDetailResponse.builder()
                            .routingType(routerDetail.getRoutingType())
                            .routingProtocols(routerDetail.getRoutingProtocols())
                            .wanInterfaceCount(routerDetail.getWanInterfaceCount())
                            .lanInterfaceCount(routerDetail.getLanInterfaceCount())
                            .haSupported(routerDetail.getHaSupported())
                            .build()
            );
        }

        if (firewallDetail != null) {
            response.firewallDetail(
                    NetworkRegistrationResponse.FirewallDetailResponse.builder()
                            .firewallType(firewallDetail.getFirewallType())
                            .throughputMbps(firewallDetail.getThroughputMbps())
                            .vpnSupported(firewallDetail.getVpnSupported())
                            .ipsSupported(firewallDetail.getIpsSupported())
                            .haSupported(firewallDetail.getHaSupported())
                            .build()
            );
        }

        return response.build();
    }

    private boolean isNetworkType(String ciTypeCode) {
        return SWITCH.equals(ciTypeCode)
                || ROUTER.equals(ciTypeCode)
                || FIREWALL.equals(ciTypeCode);
    }

    private void validateSubtype(
            String ciTypeCode,
            boolean hasSwitch,
            boolean hasRouter,
            boolean hasFirewall
    ) {
        int subtypeCount =
                (hasSwitch ? 1 : 0)
                        + (hasRouter ? 1 : 0)
                        + (hasFirewall ? 1 : 0);

        boolean matches =
                (SWITCH.equals(ciTypeCode) && hasSwitch)
                        || (ROUTER.equals(ciTypeCode) && hasRouter)
                        || (FIREWALL.equals(ciTypeCode) && hasFirewall);

        if (subtypeCount != 1 || !matches) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_DETAIL_REQUIRED
            );
        }
    }

    private void validateSwitchRequest(UpdateNetworkDetailRequest request) {
        if (request.getSwitchLayer() == null
                || request.getSwitchLayer().isBlank()
                || request.getPortCount() == null
                || request.getPortCount() <= 0
                || hasRouterFields(request)
                || hasFirewallFields(request)) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_DETAIL_REQUIRED
            );
        }
    }

    private void validateRouterRequest(UpdateNetworkDetailRequest request) {
        if (request.getRoutingType() == null
                || request.getRoutingType().isBlank()
                || hasSwitchFields(request)
                || hasFirewallFields(request)) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_DETAIL_REQUIRED
            );
        }

        validateNonNegative(request.getWanInterfaceCount());
        validateNonNegative(request.getLanInterfaceCount());
    }

    private void validateFirewallRequest(UpdateNetworkDetailRequest request) {
        if (request.getFirewallType() == null
                || request.getFirewallType().isBlank()
                || hasSwitchFields(request)
                || hasRouterFields(request)) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_DETAIL_REQUIRED
            );
        }

        if (request.getThroughputMbps() != null
                && request.getThroughputMbps().signum() <= 0) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_DETAIL_REQUIRED
            );
        }
    }

    private void validateNonNegative(Integer value) {
        if (value != null && value < 0) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_DETAIL_REQUIRED
            );
        }
    }

    private boolean hasSwitchFields(UpdateNetworkDetailRequest request) {
        return request.getSwitchLayer() != null
                || request.getPortCount() != null
                || request.getPoeSupported() != null
                || request.getVlanSupported() != null
                || request.getStackingSupported() != null;
    }

    private boolean hasRouterFields(UpdateNetworkDetailRequest request) {
        return request.getRoutingType() != null
                || request.getRoutingProtocols() != null
                || request.getWanInterfaceCount() != null
                || request.getLanInterfaceCount() != null
                || request.getRouterHaSupported() != null;
    }

    private boolean hasFirewallFields(UpdateNetworkDetailRequest request) {
        return request.getFirewallType() != null
                || request.getThroughputMbps() != null
                || request.getVpnSupported() != null
                || request.getIpsSupported() != null
                || request.getFirewallHaSupported() != null;
    }

    private Map<String, Object[]> collectCommonChanges(
            NetworkDetail detail,
            UpdateNetworkDetailRequest request
    ) {
        Map<String, Object[]> changes = new LinkedHashMap<>();

        addChange(changes, "network.hostname",
                detail.getHostname(), request.getHostname());
        addChange(changes, "network.manufacturer",
                detail.getManufacturer(), request.getManufacturer());
        addChange(changes, "network.model_name",
                detail.getModelName(), request.getModelName());
        addChange(changes, "network.management_ip",
                detail.getManagementIp(), request.getManagementIp());
        addChange(changes, "network.serial_number",
                detail.getSerialNumber(), request.getSerialNumber());
        addChange(changes, "network.firmware_version",
                detail.getFirmwareVersion(), request.getFirmwareVersion());
        addChange(changes, "network.installation_location",
                detail.getInstallationLocation(), request.getInstallationLocation());

        return changes;
    }

    private void collectSwitchChanges(
            Map<String, Object[]> changes,
            SwitchDetail detail,
            UpdateNetworkDetailRequest request
    ) {
        addChange(changes, "network.switch_layer",
                detail.getSwitchLayer(), request.getSwitchLayer());
        addChange(changes, "network.port_count",
                detail.getPortCount(), request.getPortCount());
        addChange(changes, "network.poe_supported",
                detail.getPoeSupported(), Boolean.TRUE.equals(request.getPoeSupported()));
        addChange(changes, "network.vlan_supported",
                detail.getVlanSupported(), Boolean.TRUE.equals(request.getVlanSupported()));
        addChange(changes, "network.stacking_supported",
                detail.getStackingSupported(), Boolean.TRUE.equals(request.getStackingSupported()));
    }

    private void collectRouterChanges(
            Map<String, Object[]> changes,
            RouterDetail detail,
            UpdateNetworkDetailRequest request
    ) {
        addChange(changes, "network.routing_type",
                detail.getRoutingType(), request.getRoutingType());
        addChange(changes, "network.routing_protocols",
                detail.getRoutingProtocols(),
                request.getRoutingProtocols() == null
                        ? List.of()
                        : request.getRoutingProtocols());
        addChange(changes, "network.wan_interface_count",
                detail.getWanInterfaceCount(),
                request.getWanInterfaceCount() == null ? 0 : request.getWanInterfaceCount());
        addChange(changes, "network.lan_interface_count",
                detail.getLanInterfaceCount(),
                request.getLanInterfaceCount() == null ? 0 : request.getLanInterfaceCount());
        addChange(changes, "network.ha_supported",
                detail.getHaSupported(), Boolean.TRUE.equals(request.getRouterHaSupported()));
    }

    private void collectFirewallChanges(
            Map<String, Object[]> changes,
            FirewallDetail detail,
            UpdateNetworkDetailRequest request
    ) {
        addChange(changes, "network.firewall_type",
                detail.getFirewallType(), request.getFirewallType());
        addChange(changes, "network.throughput_mbps",
                detail.getThroughputMbps(), request.getThroughputMbps());
        addChange(changes, "network.vpn_supported",
                detail.getVpnSupported(), Boolean.TRUE.equals(request.getVpnSupported()));
        addChange(changes, "network.ips_supported",
                detail.getIpsSupported(), Boolean.TRUE.equals(request.getIpsSupported()));
        addChange(changes, "network.ha_supported",
                detail.getHaSupported(), Boolean.TRUE.equals(request.getFirewallHaSupported()));
    }

    private void addChange(
            Map<String, Object[]> changes,
            String key,
            Object before,
            Object after
    ) {
        if (!Objects.equals(before, after)) {
            changes.put(key, new Object[]{before, after});
        }
    }
}


package com.seos.cmdb.network.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.mapper.ConfigurationItemMapper;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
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

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NetworkDetailQueryService {

    private static final String SWITCH = "SWITCH";
    private static final String ROUTER = "ROUTER";
    private static final String FIREWALL = "FIREWALL";

    private final ConfigurationItemRepository configurationItemRepository;
    private final ConfigurationItemMapper configurationItemMapper;
    private final NetworkDetailRepository networkDetailRepository;
    private final SwitchDetailRepository switchDetailRepository;
    private final RouterDetailRepository routerDetailRepository;
    private final FirewallDetailRepository firewallDetailRepository;

    /**
     * CI ID로 네트워크 상세정보 조회
     */
    public NetworkRegistrationResponse getNetworkDetail(Long ciId) {

        ConfigurationItem configurationItem = configurationItemRepository.findById(ciId)
                .orElseThrow(() -> new BusinessException(
                        NetworkErrorCode.NETWORK_CI_NOT_FOUND));

        String ciTypeCode = configurationItem.getCiType().getCode();

        if (!SWITCH.equals(ciTypeCode)
                && !ROUTER.equals(ciTypeCode)
                && !FIREWALL.equals(ciTypeCode)) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_CI_TYPE_REQUIRED);
        }

        NetworkDetail networkDetail = networkDetailRepository.findByConfigurationItemId(ciId)
                .orElseThrow(() -> new BusinessException(
                        NetworkErrorCode.NETWORK_DETAIL_NOT_FOUND));

        boolean hasSwitch = switchDetailRepository.existsByNetworkDetailId(networkDetail.getId());
        boolean hasRouter = routerDetailRepository.existsByNetworkDetailId(networkDetail.getId());
        boolean hasFirewall = firewallDetailRepository.existsByNetworkDetailId(networkDetail.getId());

        int detailCount = (hasSwitch ? 1 : 0)
                + (hasRouter ? 1 : 0)
                + (hasFirewall ? 1 : 0);

        if (detailCount != 1
                || (SWITCH.equals(ciTypeCode) && !hasSwitch)
                || (ROUTER.equals(ciTypeCode) && !hasRouter)
                || (FIREWALL.equals(ciTypeCode) && !hasFirewall)) {
            throw new BusinessException(
                    NetworkErrorCode.NETWORK_DETAIL_REQUIRED);
        }

        ConfigurationItemResponse ciResponse =
                configurationItemMapper.toResponse(configurationItem);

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

        NetworkRegistrationResponse.SwitchDetailResponse switchResponse = null;
        NetworkRegistrationResponse.RouterDetailResponse routerResponse = null;
        NetworkRegistrationResponse.FirewallDetailResponse firewallResponse = null;

        if (SWITCH.equals(ciTypeCode)) {
            SwitchDetail detail = switchDetailRepository.findByNetworkDetailId(networkDetail.getId())
                    .orElseThrow(() -> new BusinessException(
                            NetworkErrorCode.NETWORK_DETAIL_REQUIRED));

            switchResponse = NetworkRegistrationResponse.SwitchDetailResponse.builder()
                    .switchLayer(detail.getSwitchLayer())
                    .portCount(detail.getPortCount())
                    .poeSupported(detail.getPoeSupported())
                    .vlanSupported(detail.getVlanSupported())
                    .stackingSupported(detail.getStackingSupported())
                    .build();

        } else if (ROUTER.equals(ciTypeCode)) {
            RouterDetail detail = routerDetailRepository.findByNetworkDetailId(networkDetail.getId())
                    .orElseThrow(() -> new BusinessException(
                            NetworkErrorCode.NETWORK_DETAIL_REQUIRED));

            routerResponse = NetworkRegistrationResponse.RouterDetailResponse.builder()
                    .routingType(detail.getRoutingType())
                    .routingProtocols(detail.getRoutingProtocols())
                    .wanInterfaceCount(detail.getWanInterfaceCount())
                    .lanInterfaceCount(detail.getLanInterfaceCount())
                    .haSupported(detail.getHaSupported())
                    .build();

        } else {
            FirewallDetail detail = firewallDetailRepository.findByNetworkDetailId(networkDetail.getId())
                    .orElseThrow(() -> new BusinessException(
                            NetworkErrorCode.NETWORK_DETAIL_REQUIRED));

            firewallResponse = NetworkRegistrationResponse.FirewallDetailResponse.builder()
                    .firewallType(detail.getFirewallType())
                    .throughputMbps(detail.getThroughputMbps())
                    .vpnSupported(detail.getVpnSupported())
                    .ipsSupported(detail.getIpsSupported())
                    .haSupported(detail.getHaSupported())
                    .build();
        }

        return NetworkRegistrationResponse.builder()
                .configurationItem(ciResponse)
                .networkDetail(networkResponse)
                .switchDetail(switchResponse)
                .routerDetail(routerResponse)
                .firewallDetail(firewallResponse)
                .build();
    }
}

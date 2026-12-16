
package com.seos.cmdb.network.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.CiType;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NetworkDetailUpdateServiceTest {

    @Mock
    private ConfigurationItemRepository configurationItemRepository;

    @Mock
    private ConfigurationItemMapper configurationItemMapper;

    @Mock
    private CiChangeHistoryService ciChangeHistoryService;

    @Mock
    private NetworkDetailRepository networkDetailRepository;

    @Mock
    private SwitchDetailRepository switchDetailRepository;

    @Mock
    private RouterDetailRepository routerDetailRepository;

    @Mock
    private FirewallDetailRepository firewallDetailRepository;

    @InjectMocks
    private NetworkDetailUpdateService networkDetailUpdateService;

    private ConfigurationItemResponse ciResponse;

    private ConfigurationItem switchCi;
    private ConfigurationItem routerCi;
    private ConfigurationItem firewallCi;

    private NetworkDetail networkDetail;

    private SwitchDetail switchDetail;
    private RouterDetail routerDetail;
    private FirewallDetail firewallDetail;

    @BeforeEach
    void setUp() {
        switchCi = createConfigurationItem(100L, "SWITCH");
        routerCi = createConfigurationItem(200L, "ROUTER");
        firewallCi = createConfigurationItem(300L, "FIREWALL");

        ciResponse = ConfigurationItemResponse.builder()
                .id(100L)
                .ciCode("CI-000101")
                .ciName("운영 네트워크 장비")
                .ciTypeId(1L)
                .ciTypeCode("SWITCH")
                .ciTypeName("스위치")
                .build();

        networkDetail = NetworkDetail.builder()
                .configurationItem(switchCi)
                .hostname("network-prod-01")
                .manufacturer("Cisco")
                .modelName("Catalyst 9300")
                .managementIp("192.168.10.1")
                .serialNumber("SN-001")
                .firmwareVersion("17.9")
                .installationLocation("IDC 1층")
                .build();

        ReflectionTestUtils.setField(networkDetail, "id", 500L);

        switchDetail = SwitchDetail.builder()
                .networkDetail(networkDetail)
                .switchLayer("L2")
                .portCount(24)
                .poeSupported(false)
                .vlanSupported(true)
                .stackingSupported(false)
                .build();

        routerDetail = RouterDetail.builder()
                .networkDetail(networkDetail)
                .routingType("EDGE")
                .routingProtocols(List.of("OSPF"))
                .wanInterfaceCount(2)
                .lanInterfaceCount(4)
                .haSupported(false)
                .build();

        firewallDetail = FirewallDetail.builder()
                .networkDetail(networkDetail)
                .firewallType("NGFW")
                .throughputMbps(new BigDecimal("1000.00"))
                .vpnSupported(false)
                .ipsSupported(true)
                .haSupported(false)
                .build();
    }

    @Test
    void updateNetworkDetail_SWITCH_상세정보를_수정한다() {
        // given
        UpdateNetworkDetailRequest request = createSwitchRequest();

        prepareCommonMocks(switchCi);
        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(switchDetailRepository.findByNetworkDetailId(500L))
                .thenReturn(Optional.of(switchDetail));

        // when
        NetworkRegistrationResponse result =
                networkDetailUpdateService.updateNetworkDetail(100L, request);

        // then
        assertThat(networkDetail.getHostname()).isEqualTo("network-prod-02");
        assertThat(networkDetail.getManufacturer()).isEqualTo("Juniper");
        assertThat(networkDetail.getManagementIp()).isEqualTo("192.168.10.2");

        assertThat(switchDetail.getSwitchLayer()).isEqualTo("L3");
        assertThat(switchDetail.getPortCount()).isEqualTo(48);
        assertThat(switchDetail.getPoeSupported()).isTrue();
        assertThat(switchDetail.getVlanSupported()).isTrue();
        assertThat(switchDetail.getStackingSupported()).isTrue();

        assertThat(result.getNetworkDetail().getHostname())
                .isEqualTo("network-prod-02");
        assertThat(result.getSwitchDetail().getSwitchLayer()).isEqualTo("L3");
        assertThat(result.getSwitchDetail().getPortCount()).isEqualTo(48);
        assertThat(result.getRouterDetail()).isNull();
        assertThat(result.getFirewallDetail()).isNull();

        verify(ciChangeHistoryService).recordUpdated(
                eq(switchCi),
                argThat(changes ->
                        changes != null
                                && changes.containsKey("network.hostname")
                                && changes.containsKey("network.switch_layer")
                                && changes.containsKey("network.port_count")
                ),
                eq("네트워크 상세정보 수정")
        );
    }

    @Test
    void updateNetworkDetail_ROUTER_상세정보를_수정한다() {
        // given
        UpdateNetworkDetailRequest request = createRouterRequest();

        prepareCommonMocks(routerCi);
        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(routerDetailRepository.findByNetworkDetailId(500L))
                .thenReturn(Optional.of(routerDetail));

        // when
        NetworkRegistrationResponse result =
                networkDetailUpdateService.updateNetworkDetail(200L, request);

        // then
        assertThat(networkDetail.getHostname()).isEqualTo("router-prod-02");

        assertThat(routerDetail.getRoutingType()).isEqualTo("CORE");
        assertThat(routerDetail.getRoutingProtocols())
                .containsExactly("BGP", "OSPF");
        assertThat(routerDetail.getWanInterfaceCount()).isEqualTo(4);
        assertThat(routerDetail.getLanInterfaceCount()).isEqualTo(8);
        assertThat(routerDetail.getHaSupported()).isTrue();

        assertThat(result.getRouterDetail().getRoutingType()).isEqualTo("CORE");
        assertThat(result.getRouterDetail().getRoutingProtocols())
                .containsExactly("BGP", "OSPF");
        assertThat(result.getSwitchDetail()).isNull();
        assertThat(result.getFirewallDetail()).isNull();

        verify(ciChangeHistoryService).recordUpdated(
                eq(routerCi),
                argThat(changes ->
                        changes != null
                                && changes.containsKey("network.hostname")
                                && changes.containsKey("network.routing_type")
                                && changes.containsKey("network.routing_protocols")
                                && changes.containsKey("network.wan_interface_count")
                ),
                eq("네트워크 상세정보 수정")
        );
    }

    @Test
    void updateNetworkDetail_FIREWALL_상세정보를_수정한다() {
        // given
        UpdateNetworkDetailRequest request = createFirewallRequest();

        prepareCommonMocks(firewallCi);
        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(firewallDetailRepository.findByNetworkDetailId(500L))
                .thenReturn(Optional.of(firewallDetail));

        // when
        NetworkRegistrationResponse result =
                networkDetailUpdateService.updateNetworkDetail(300L, request);

        // then
        assertThat(networkDetail.getHostname()).isEqualTo("firewall-prod-02");

        assertThat(firewallDetail.getFirewallType()).isEqualTo("UTM");
        assertThat(firewallDetail.getThroughputMbps())
                .isEqualByComparingTo("2500.00");
        assertThat(firewallDetail.getVpnSupported()).isTrue();
        assertThat(firewallDetail.getIpsSupported()).isTrue();
        assertThat(firewallDetail.getHaSupported()).isTrue();

        assertThat(result.getFirewallDetail().getFirewallType()).isEqualTo("UTM");
        assertThat(result.getFirewallDetail().getThroughputMbps())
                .isEqualByComparingTo("2500.00");
        assertThat(result.getSwitchDetail()).isNull();
        assertThat(result.getRouterDetail()).isNull();

        verify(ciChangeHistoryService).recordUpdated(
                eq(firewallCi),
                argThat(changes ->
                        changes != null
                                && changes.containsKey("network.hostname")
                                && changes.containsKey("network.firewall_type")
                                && changes.containsKey("network.throughput_mbps")
                ),
                eq("네트워크 상세정보 수정")
        );
    }

    @Test
    void updateNetworkDetail_존재하지_않는_CI이면_예외가_발생한다() {
        UpdateNetworkDetailRequest request = createSwitchRequest();

        when(configurationItemRepository.findById(999L))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> networkDetailUpdateService.updateNetworkDetail(999L, request))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_CI_NOT_FOUND);

        verifyNoInteractions(ciChangeHistoryService);
        verify(networkDetailRepository, never())
                .findByConfigurationItemId(anyLong());
    }

    @Test
    void updateNetworkDetail_Network가_아닌_CI이면_예외가_발생한다() {
        ConfigurationItem databaseCi = createConfigurationItem(400L, "DATABASE");

        when(configurationItemRepository.findById(400L))
                .thenReturn(Optional.of(databaseCi));

        assertThatThrownBy(() -> networkDetailUpdateService.updateNetworkDetail(
                400L, createSwitchRequest()))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_CI_TYPE_REQUIRED);

        verify(networkDetailRepository, never())
                .findByConfigurationItemId(anyLong());
        verifyNoInteractions(ciChangeHistoryService);
    }

    @Test
    void updateNetworkDetail_공통_상세정보가_없으면_예외가_발생한다() {
        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(switchCi));

        when(networkDetailRepository.findByConfigurationItemId(100L))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> networkDetailUpdateService.updateNetworkDetail(
                100L, createSwitchRequest()))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_NOT_FOUND);

        verifyNoInteractions(ciChangeHistoryService);
        verify(configurationItemMapper, never()).toResponse(any());
    }

    @Test
    void updateNetworkDetail_유형별_상세정보가_없으면_예외가_발생한다() {
        prepareCommonMocks(switchCi);

        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);

        assertThatThrownBy(() -> networkDetailUpdateService.updateNetworkDetail(
                100L, createSwitchRequest()))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_REQUIRED);

        verifyNoInteractions(ciChangeHistoryService);
        verify(configurationItemMapper, never()).toResponse(any());
    }

    @Test
    void updateNetworkDetail_CI유형과_하위상세정보가_일치하지_않으면_예외가_발생한다() {
        prepareCommonMocks(switchCi);

        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);

        assertThatThrownBy(() -> networkDetailUpdateService.updateNetworkDetail(
                100L, createSwitchRequest()))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_REQUIRED);

        verifyNoInteractions(ciChangeHistoryService);
        verify(configurationItemMapper, never()).toResponse(any());
    }

    @Test
    void updateNetworkDetail_SWITCH에_다른_유형의_필드가_포함되면_예외가_발생한다() {
        UpdateNetworkDetailRequest request = createSwitchRequest();
        ReflectionTestUtils.setField(request, "routingType", "CORE");

        prepareCommonMocks(switchCi);

        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);

        assertThatThrownBy(() -> networkDetailUpdateService.updateNetworkDetail(100L, request))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_REQUIRED);

        verifyNoInteractions(ciChangeHistoryService);
    }

    @Test
    void updateNetworkDetail_변경사항이_없으면_수정이력을_기록하지_않는다() {
        UpdateNetworkDetailRequest request = new UpdateNetworkDetailRequest();

        ReflectionTestUtils.setField(request, "hostname", "network-prod-01");
        ReflectionTestUtils.setField(request, "manufacturer", "Cisco");
        ReflectionTestUtils.setField(request, "modelName", "Catalyst 9300");
        ReflectionTestUtils.setField(request, "managementIp", "192.168.10.1");
        ReflectionTestUtils.setField(request, "serialNumber", "SN-001");
        ReflectionTestUtils.setField(request, "firmwareVersion", "17.9");
        ReflectionTestUtils.setField(request, "installationLocation", "IDC 1층");

        ReflectionTestUtils.setField(request, "switchLayer", "L2");
        ReflectionTestUtils.setField(request, "portCount", 24);
        ReflectionTestUtils.setField(request, "poeSupported", false);
        ReflectionTestUtils.setField(request, "vlanSupported", true);
        ReflectionTestUtils.setField(request, "stackingSupported", false);

        prepareCommonMocks(switchCi);

        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(switchDetailRepository.findByNetworkDetailId(500L))
                .thenReturn(Optional.of(switchDetail));

        NetworkRegistrationResponse result = networkDetailUpdateService.updateNetworkDetail(100L, request);

        assertThat(result.getNetworkDetail().getHostname())
                .isEqualTo("network-prod-01");
        assertThat(result.getSwitchDetail().getPortCount()).isEqualTo(24);

        verify(ciChangeHistoryService, never())
                .recordUpdated(any(), anyMap(), anyString());
    }

    private ConfigurationItem createConfigurationItem(Long id, String typeCode) {
        CiType ciType = CiType.builder()
                .id(id)
                .code(typeCode)
                .name(typeCode)
                .assignable(true)
                .enabled(true)
                .build();

        return ConfigurationItem.builder()
                .id(id)
                .ciCode("CI-" + id)
                .ciName(typeCode + " 장비")
                .ciType(ciType)
                .build();
    }

    private void prepareCommonMocks(ConfigurationItem configurationItem) {
        networkDetail = NetworkDetail.builder()
                .configurationItem(configurationItem)
                .hostname("network-prod-01")
                .manufacturer("Cisco")
                .modelName("Catalyst 9300")
                .managementIp("192.168.10.1")
                .serialNumber("SN-001")
                .firmwareVersion("17.9")
                .installationLocation("IDC 1층")
                .build();

        ReflectionTestUtils.setField(networkDetail, "id", 500L);

        when(configurationItemRepository.findById(configurationItem.getId()))
                .thenReturn(Optional.of(configurationItem));

        when(networkDetailRepository.findByConfigurationItemId(configurationItem.getId()))
                .thenReturn(Optional.of(networkDetail));

        lenient().when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(ciResponse);
    }

    private UpdateNetworkDetailRequest createSwitchRequest() {
        UpdateNetworkDetailRequest request = createCommonRequest("network-prod-02");

        ReflectionTestUtils.setField(request, "manufacturer", "Juniper");
        ReflectionTestUtils.setField(request, "managementIp", "192.168.10.2");
        ReflectionTestUtils.setField(request, "switchLayer", "L3");
        ReflectionTestUtils.setField(request, "portCount", 48);
        ReflectionTestUtils.setField(request, "poeSupported", true);
        ReflectionTestUtils.setField(request, "vlanSupported", true);
        ReflectionTestUtils.setField(request, "stackingSupported", true);

        return request;
    }

    private UpdateNetworkDetailRequest createRouterRequest() {
        UpdateNetworkDetailRequest request = createCommonRequest("router-prod-02");

        ReflectionTestUtils.setField(request, "routingType", "CORE");
        ReflectionTestUtils.setField(request, "routingProtocols", List.of("BGP", "OSPF"));
        ReflectionTestUtils.setField(request, "wanInterfaceCount", 4);
        ReflectionTestUtils.setField(request, "lanInterfaceCount", 8);
        ReflectionTestUtils.setField(request, "routerHaSupported", true);

        return request;
    }

    private UpdateNetworkDetailRequest createFirewallRequest() {
        UpdateNetworkDetailRequest request = createCommonRequest("firewall-prod-02");

        ReflectionTestUtils.setField(request, "firewallType", "UTM");
        ReflectionTestUtils.setField(request, "throughputMbps", new BigDecimal("2500.00"));
        ReflectionTestUtils.setField(request, "vpnSupported", true);
        ReflectionTestUtils.setField(request, "ipsSupported", true);
        ReflectionTestUtils.setField(request, "firewallHaSupported", true);

        return request;
    }

    private UpdateNetworkDetailRequest createCommonRequest(String hostname) {
        UpdateNetworkDetailRequest request = new UpdateNetworkDetailRequest();
        ReflectionTestUtils.setField(request, "hostname", hostname);
        ReflectionTestUtils.setField(request, "manufacturer", "Juniper");
        ReflectionTestUtils.setField(request, "modelName", "EX4650");
        ReflectionTestUtils.setField(request, "managementIp", "192.168.10.2");
        ReflectionTestUtils.setField(request, "serialNumber", "SN-002");
        ReflectionTestUtils.setField(request, "firmwareVersion", "20.4");
        ReflectionTestUtils.setField(request, "installationLocation", "IDC 2층");
        return request;
    }
}


package com.seos.cmdb.network.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.ci.entity.CiType;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NetworkDetailQueryServiceTest {

    @Mock
    private ConfigurationItemRepository configurationItemRepository;

    @Mock
    private NetworkDetailRepository networkDetailRepository;

    @Mock
    private SwitchDetailRepository switchDetailRepository;

    @Mock
    private RouterDetailRepository routerDetailRepository;

    @Mock
    private FirewallDetailRepository firewallDetailRepository;

    @Mock
    private ConfigurationItemMapper configurationItemMapper;

    @InjectMocks
    private NetworkDetailQueryService networkDetailQueryService;

    private ConfigurationItem configurationItem;
    private ConfigurationItemResponse ciResponse;
    private NetworkDetail networkDetail;

    @BeforeEach
    void setUp() {
        configurationItem = createConfigurationItem("SWITCH", 100L);

        ciResponse = ConfigurationItemResponse.builder()
                .id(100L)
                .ciCode("CI-000101")
                .ciName("운영 네트워크 장비 01")
                .ciTypeId(1L)
                .ciTypeCode("SWITCH")
                .ciTypeName("스위치")
                .status(CiStatus.PLANNED)
                .environment(CiEnvironment.PROD)
                .build();

        networkDetail = NetworkDetail.builder()
                .id(500L)
                .configurationItem(configurationItem)
                .hostname("switch-prod-01")
                .manufacturer("Cisco")
                .modelName("Catalyst")
                .managementIp("192.168.10.11")
                .serialNumber("SN-001")
                .firmwareVersion("17.9")
                .installationLocation("서울 전산실")
                .build();
    }

    @Test
    void getNetworkDetail_SWITCH_CI와_스위치상세정보를_조회한다() {
        // given
        SwitchDetail switchDetail = SwitchDetail.builder()
                .networkDetail(networkDetail)
                .switchLayer("L3")
                .portCount(48)
                .poeSupported(true)
                .vlanSupported(true)
                .stackingSupported(false)
                .build();

        givenCommonNetworkData();

        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(switchDetailRepository.findByNetworkDetailId(500L))
                .thenReturn(Optional.of(switchDetail));

        // when
        NetworkRegistrationResponse result = networkDetailQueryService.getNetworkDetail(100L);

        // then
        assertThat(result.getConfigurationItem().getCiTypeCode())
                .isEqualTo("SWITCH");
        assertThat(result.getNetworkDetail().getHostname())
                .isEqualTo("switch-prod-01");

        assertThat(result.getSwitchDetail()).isNotNull();
        assertThat(result.getSwitchDetail().getSwitchLayer())
                .isEqualTo("L3");
        assertThat(result.getSwitchDetail().getPortCount())
                .isEqualTo(48);
        assertThat(result.getSwitchDetail().getPoeSupported())
                .isTrue();

        assertThat(result.getRouterDetail()).isNull();
        assertThat(result.getFirewallDetail()).isNull();
    }

    @Test
    void getNetworkDetail_ROUTER_CI와_라우터상세정보를_조회한다() {
        // given
        configurationItem = createConfigurationItem("ROUTER", 100L);

        networkDetail = NetworkDetail.builder()
                .id(500L)
                .configurationItem(configurationItem)
                .hostname("router-prod-01")
                .manufacturer("Cisco")
                .modelName("ISR")
                .managementIp("192.168.10.12")
                .build();

        ciResponse = ConfigurationItemResponse.builder()
                .id(100L)
                .ciCode("CI-000101")
                .ciName("운영 네트워크 장비 01")
                .ciTypeId(1L)
                .ciTypeCode("ROUTER")
                .ciTypeName("라우터")
                .status(CiStatus.PLANNED)
                .environment(CiEnvironment.PROD)
                .build();

        RouterDetail routerDetail = RouterDetail.builder()
                .networkDetail(networkDetail)
                .routingType("ENTERPRISE")
                .routingProtocols(List.of("OSPF", "BGP"))
                .wanInterfaceCount(2)
                .lanInterfaceCount(8)
                .haSupported(true)
                .build();

        givenCommonNetworkData();

        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(routerDetailRepository.findByNetworkDetailId(500L))
                .thenReturn(Optional.of(routerDetail));

        // when
        NetworkRegistrationResponse result = networkDetailQueryService.getNetworkDetail(100L);

        // then
        assertThat(result.getConfigurationItem().getCiTypeCode())
                .isEqualTo("ROUTER");
        assertThat(result.getRouterDetail()).isNotNull();
        assertThat(result.getRouterDetail().getRoutingType())
                .isEqualTo("ENTERPRISE");
        assertThat(result.getRouterDetail().getRoutingProtocols())
                .containsExactly("OSPF", "BGP");
        assertThat(result.getRouterDetail().getWanInterfaceCount())
                .isEqualTo(2);
        assertThat(result.getRouterDetail().getHaSupported())
                .isTrue();

        assertThat(result.getSwitchDetail()).isNull();
        assertThat(result.getFirewallDetail()).isNull();
    }

    @Test
    void getNetworkDetail_FIREWALL_CI와_방화벽상세정보를_조회한다() {
        // given
        configurationItem = createConfigurationItem("FIREWALL", 100L);

        networkDetail = NetworkDetail.builder()
                .id(500L)
                .configurationItem(configurationItem)
                .hostname("firewall-prod-01")
                .manufacturer("Fortinet")
                .modelName("FortiGate")
                .managementIp("192.168.10.13")
                .build();

        ciResponse = ConfigurationItemResponse.builder()
                .id(100L)
                .ciCode("CI-000101")
                .ciName("운영 네트워크 장비 01")
                .ciTypeId(1L)
                .ciTypeCode("FIREWALL")
                .ciTypeName("방화벽")
                .status(CiStatus.PLANNED)
                .environment(CiEnvironment.PROD)
                .build();

        FirewallDetail firewallDetail = FirewallDetail.builder()
                .networkDetail(networkDetail)
                .firewallType("NGFW")
                .throughputMbps(new BigDecimal("1000.00"))
                .vpnSupported(true)
                .ipsSupported(true)
                .haSupported(true)
                .build();

        givenCommonNetworkData();

        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(firewallDetailRepository.findByNetworkDetailId(500L))
                .thenReturn(Optional.of(firewallDetail));

        // when
        NetworkRegistrationResponse result = networkDetailQueryService.getNetworkDetail(100L);

        // then
        assertThat(result.getConfigurationItem().getCiTypeCode())
                .isEqualTo("FIREWALL");
        assertThat(result.getFirewallDetail()).isNotNull();
        assertThat(result.getFirewallDetail().getFirewallType())
                .isEqualTo("NGFW");
        assertThat(result.getFirewallDetail().getThroughputMbps())
                .isEqualByComparingTo("1000.00");
        assertThat(result.getFirewallDetail().getVpnSupported())
                .isTrue();
        assertThat(result.getFirewallDetail().getIpsSupported())
                .isTrue();

        assertThat(result.getSwitchDetail()).isNull();
        assertThat(result.getRouterDetail()).isNull();
    }

    @Test
    void getNetworkDetail_존재하지_않는_CI이면_예외가_발생한다() {
        // given
        when(configurationItemRepository.findById(999L))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> networkDetailQueryService.getNetworkDetail(999L))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_CI_NOT_FOUND);

        verify(networkDetailRepository, never())
                .findByConfigurationItemId(anyLong());

        verify(configurationItemMapper, never())
                .toResponse(any());
    }

    @Test
    void getNetworkDetail_NETWORK가_아닌_CI이면_예외가_발생한다() {
        // given
        ConfigurationItem databaseCi = createConfigurationItem("DATABASE", 200L);

        when(configurationItemRepository.findById(200L))
                .thenReturn(Optional.of(databaseCi));

        // when & then
        assertThatThrownBy(() -> networkDetailQueryService.getNetworkDetail(200L))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_CI_TYPE_REQUIRED);

        verify(networkDetailRepository, never())
                .findByConfigurationItemId(anyLong());

        verify(configurationItemMapper, never())
                .toResponse(any());
    }

    @Test
    void getNetworkDetail_NETWORK상세정보가_없으면_예외가_발생한다() {
        // given
        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(configurationItem));

        when(networkDetailRepository.findByConfigurationItemId(100L))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> networkDetailQueryService.getNetworkDetail(100L))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_NOT_FOUND);

        verify(configurationItemMapper, never())
                .toResponse(any());
    }

    @Test
    void getNetworkDetail_하위상세정보가_없으면_예외가_발생한다() {
        // given
        givenCommonNetworkData();

        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);

        // when & then
        assertThatThrownBy(() -> networkDetailQueryService.getNetworkDetail(100L))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_REQUIRED);
    }

    @Test
    void getNetworkDetail_하위상세정보가_중복되면_예외가_발생한다() {
        // given
        givenCommonNetworkData();

        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);

        // when & then
        assertThatThrownBy(() -> networkDetailQueryService.getNetworkDetail(100L))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_REQUIRED);
    }

    @Test
    void getNetworkDetail_CI유형과_하위상세정보가_일치하지_않으면_예외가_발생한다() {
        // given
        givenCommonNetworkData();

        when(switchDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);
        when(routerDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(true);
        when(firewallDetailRepository.existsByNetworkDetailId(500L))
                .thenReturn(false);

        // when & then
        assertThatThrownBy(() -> networkDetailQueryService.getNetworkDetail(100L))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_REQUIRED);
    }

    private void givenCommonNetworkData() {
        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(configurationItem));

        when(networkDetailRepository.findByConfigurationItemId(100L))
                .thenReturn(Optional.of(networkDetail));

        lenient().when(configurationItemMapper.toResponse(configurationItem))
                .thenReturn(ciResponse);
    }

    private ConfigurationItem createConfigurationItem(
            String ciTypeCode,
            Long ciId) {
        CiType ciType = CiType.builder()
                .id(ciId)
                .code(ciTypeCode)
                .name(ciTypeCode)
                .assignable(true)
                .enabled(true)
                .build();

        return ConfigurationItem.builder()
                .id(ciId)
                .ciCode("CI-000101")
                .ciName("운영 네트워크 장비 01")
                .ciType(ciType)
                .status(CiStatus.PLANNED)
                .environment(CiEnvironment.PROD)
                .build();
    }
}

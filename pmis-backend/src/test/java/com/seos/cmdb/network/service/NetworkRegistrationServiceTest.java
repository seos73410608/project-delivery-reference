
package com.seos.cmdb.network.service;

import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NetworkRegistrationServiceTest {

    @Mock
    private ConfigurationItemCreationService configurationItemCreationService;

    @Mock
    private ConfigurationItemValidationService configurationItemValidationService;

    @Mock
    private ConfigurationItemMapper configurationItemMapper;

    @Mock
    private NetworkDetailRepository networkDetailRepository;

    @Mock
    private SwitchDetailRepository switchDetailRepository;

    @Mock
    private RouterDetailRepository routerDetailRepository;

    @Mock
    private FirewallDetailRepository firewallDetailRepository;

    @InjectMocks
    private NetworkRegistrationService networkRegistrationService;

    private CreateNetworkRequest request;

    @BeforeEach
    void setUp() {
        request = new CreateNetworkRequest();

        ReflectionTestUtils.setField(request, "ciName", "운영 네트워크 장비 01");
        ReflectionTestUtils.setField(request, "ciTypeId", 1L);
        ReflectionTestUtils.setField(request, "environment", CiEnvironment.PROD);

        ReflectionTestUtils.setField(request, "hostname", "network-prod-01");
        ReflectionTestUtils.setField(request, "manufacturer", "Cisco");
        ReflectionTestUtils.setField(request, "modelName", "Network Model");
        ReflectionTestUtils.setField(request, "managementIp", "192.168.10.21");
        ReflectionTestUtils.setField(request, "serialNumber", "SN-0001");
        ReflectionTestUtils.setField(request, "firmwareVersion", "1.0");
        ReflectionTestUtils.setField(request, "installationLocation", "IDC");

        lenient().when(networkDetailRepository.save(any(NetworkDetail.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        lenient().when(switchDetailRepository.save(any(SwitchDetail.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        lenient().when(routerDetailRepository.save(any(RouterDetail.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        lenient().when(firewallDetailRepository.save(any(FirewallDetail.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void register_SWITCH_CI와_스위치상세정보를_함께_생성한다() {
        CiType ciType = createCiType("SWITCH", "스위치");
        ConfigurationItem ci = createConfigurationItem(ciType);
        prepareCommonMocks(ciType, ci, "SWITCH");

        ReflectionTestUtils.setField(request, "switchLayer", "L3");
        ReflectionTestUtils.setField(request, "portCount", 48);
        ReflectionTestUtils.setField(request, "poeSupported", true);
        ReflectionTestUtils.setField(request, "vlanSupported", true);

        NetworkRegistrationResponse result =
                networkRegistrationService.register(request);

        assertThat(result.getConfigurationItem().getCiTypeCode())
                .isEqualTo("SWITCH");
        assertThat(result.getNetworkDetail().getHostname())
                .isEqualTo("network-prod-01");
        assertThat(result.getSwitchDetail().getSwitchLayer())
                .isEqualTo("L3");
        assertThat(result.getSwitchDetail().getPortCount())
                .isEqualTo(48);
        assertThat(result.getSwitchDetail().getPoeSupported()).isTrue();

        assertThat(result.getRouterDetail()).isNull();
        assertThat(result.getFirewallDetail()).isNull();

        verify(networkDetailRepository).save(any(NetworkDetail.class));
        verify(switchDetailRepository).save(any(SwitchDetail.class));
        verify(routerDetailRepository, never()).save(any());
        verify(firewallDetailRepository, never()).save(any());
    }

    @Test
    void register_ROUTER_CI와_라우터상세정보를_함께_생성한다() {
        CiType ciType = createCiType("ROUTER", "라우터");
        ConfigurationItem ci = createConfigurationItem(ciType);
        prepareCommonMocks(ciType, ci, "ROUTER");

        ReflectionTestUtils.setField(request, "routingType", "EDGE");
        ReflectionTestUtils.setField(request, "routingProtocols",
                List.of("OSPF", "BGP"));
        ReflectionTestUtils.setField(request, "wanInterfaceCount", 2);
        ReflectionTestUtils.setField(request, "lanInterfaceCount", 8);
        ReflectionTestUtils.setField(request, "routerHaSupported", true);

        NetworkRegistrationResponse result =
                networkRegistrationService.register(request);

        assertThat(result.getConfigurationItem().getCiTypeCode())
                .isEqualTo("ROUTER");
        assertThat(result.getRouterDetail().getRoutingType())
                .isEqualTo("EDGE");
        assertThat(result.getRouterDetail().getRoutingProtocols())
                .containsExactly("OSPF", "BGP");
        assertThat(result.getRouterDetail().getWanInterfaceCount())
                .isEqualTo(2);
        assertThat(result.getRouterDetail().getLanInterfaceCount())
                .isEqualTo(8);
        assertThat(result.getRouterDetail().getHaSupported()).isTrue();

        assertThat(result.getSwitchDetail()).isNull();
        assertThat(result.getFirewallDetail()).isNull();

        verify(networkDetailRepository).save(any(NetworkDetail.class));
        verify(routerDetailRepository).save(any(RouterDetail.class));
        verify(switchDetailRepository, never()).save(any());
        verify(firewallDetailRepository, never()).save(any());
    }

    @Test
    void register_FIREWALL_CI와_방화벽상세정보를_함께_생성한다() {
        CiType ciType = createCiType("FIREWALL", "방화벽");
        ConfigurationItem ci = createConfigurationItem(ciType);
        prepareCommonMocks(ciType, ci, "FIREWALL");

        ReflectionTestUtils.setField(request, "firewallType", "NGFW");
        ReflectionTestUtils.setField(request, "throughputMbps",
                new BigDecimal("1000.00"));
        ReflectionTestUtils.setField(request, "vpnSupported", true);
        ReflectionTestUtils.setField(request, "ipsSupported", true);
        ReflectionTestUtils.setField(request, "firewallHaSupported", true);

        NetworkRegistrationResponse result =
                networkRegistrationService.register(request);

        assertThat(result.getConfigurationItem().getCiTypeCode())
                .isEqualTo("FIREWALL");
        assertThat(result.getFirewallDetail().getFirewallType())
                .isEqualTo("NGFW");
        assertThat(result.getFirewallDetail().getThroughputMbps())
                .isEqualByComparingTo("1000.00");
        assertThat(result.getFirewallDetail().getVpnSupported()).isTrue();
        assertThat(result.getFirewallDetail().getIpsSupported()).isTrue();
        assertThat(result.getFirewallDetail().getHaSupported()).isTrue();

        assertThat(result.getSwitchDetail()).isNull();
        assertThat(result.getRouterDetail()).isNull();

        verify(networkDetailRepository).save(any(NetworkDetail.class));
        verify(firewallDetailRepository).save(any(FirewallDetail.class));
        verify(switchDetailRepository, never()).save(any());
        verify(routerDetailRepository, never()).save(any());
    }

    @Test
    void register_NETWORK가_아닌_CI_Type이면_예외가_발생한다() {
        CiType ciType = createCiType("DATABASE", "데이터베이스");

        when(configurationItemValidationService.resolveAssignableCiType(1L))
                .thenReturn(ciType);

        assertThatThrownBy(() -> networkRegistrationService.register(request))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_CI_TYPE_REQUIRED);

        verify(configurationItemCreationService, never())
                .create(anyString(), any(CiType.class), any(),
                        any(), any(), any(), anyMap());

        verify(networkDetailRepository, never()).save(any());
    }

    @Test
    void register_SWITCH_필수상세정보가_누락되면_예외가_발생한다() {
        CiType ciType = createCiType("SWITCH", "스위치");

        when(configurationItemValidationService.resolveAssignableCiType(1L))
                .thenReturn(ciType);

        ReflectionTestUtils.setField(request, "switchLayer", null);
        ReflectionTestUtils.setField(request, "portCount", 48);

        assertThatThrownBy(() -> networkRegistrationService.register(request))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(NetworkErrorCode.NETWORK_DETAIL_REQUIRED);

        verify(configurationItemCreationService, never())
                .create(anyString(), any(CiType.class), any(),
                        any(), any(), any(), anyMap());

        verify(networkDetailRepository, never()).save(any());
    }

    @Test
    void register_담당자_검증에_실패하면_CI를_생성하지_않는다() {
        CiType ciType = createCiType("SWITCH", "스위치");

        when(configurationItemValidationService.resolveAssignableCiType(1L))
                .thenReturn(ciType);

        ReflectionTestUtils.setField(request, "switchLayer", "L3");
        ReflectionTestUtils.setField(request, "portCount", 48);

        when(configurationItemValidationService.resolveManager(null))
                .thenThrow(new BusinessException(
                        com.seos.cmdb.ci.exception.ConfigurationItemErrorCode.CI_MANAGER_NOT_FOUND
                ));

        assertThatThrownBy(() -> networkRegistrationService.register(request))
                .isInstanceOf(BusinessException.class);

        verify(configurationItemCreationService, never())
                .create(anyString(), any(CiType.class), any(),
                        any(), any(), any(), anyMap());

        verify(networkDetailRepository, never()).save(any());
    }

    private void prepareCommonMocks(
            CiType ciType,
            ConfigurationItem ci,
            String ciTypeCode
    ) {
        when(configurationItemValidationService.resolveAssignableCiType(1L))
                .thenReturn(ciType);

        when(configurationItemValidationService.resolveManager(null))
                .thenReturn(null);

        when(configurationItemCreationService.create(
                eq("운영 네트워크 장비 01"),
                eq(ciType),
                eq(CiEnvironment.PROD),
                isNull(),
                isNull(),
                isNull(),
                anyMap()
        )).thenReturn(ci);

        when(configurationItemMapper.toResponse(ci))
                .thenReturn(ConfigurationItemResponse.builder()
                        .id(100L)
                        .ciCode("CI-000101")
                        .ciName("운영 네트워크 장비 01")
                        .ciTypeId(1L)
                        .ciTypeCode(ciTypeCode)
                        .ciTypeName(ciType.getName())
                        .status(CiStatus.PLANNED)
                        .environment(CiEnvironment.PROD)
                        .build());
    }

    private CiType createCiType(String code, String name) {
        return CiType.builder()
                .id(1L)
                .code(code)
                .name(name)
                .assignable(true)
                .enabled(true)
                .build();
    }

    private ConfigurationItem createConfigurationItem(CiType ciType) {
        return ConfigurationItem.builder()
                .id(100L)
                .ciCode("CI-000101")
                .ciName("운영 네트워크 장비 01")
                .ciType(ciType)
                .status(CiStatus.PLANNED)
                .environment(CiEnvironment.PROD)
                .build();
    }
}

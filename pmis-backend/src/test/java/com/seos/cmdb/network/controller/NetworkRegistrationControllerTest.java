
package com.seos.cmdb.network.controller;

import com.seos.pmis.auth.service.UserSessionService;
import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.network.dto.request.CreateNetworkRequest;
import com.seos.cmdb.network.dto.response.NetworkRegistrationResponse;
import com.seos.cmdb.network.service.NetworkRegistrationService;
import com.seos.pmis.auth.security.filter.JwtAuthenticationFilter;
import com.seos.pmis.auth.security.handler.JwtAccessDeniedHandler;
import com.seos.pmis.auth.security.handler.JwtAuthenticationEntryPoint;
import com.seos.pmis.auth.security.jwt.JwtProvider;
import com.seos.pmis.auth.service.CustomUserDetailsService;
import com.seos.pmis.config.security.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.never;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(NetworkRegistrationController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class NetworkRegistrationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private NetworkRegistrationService networkRegistrationService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    @Test
    @WithMockUser(roles = "PM")
    void register_PM은_Network장비를_등록할_수_있다() throws Exception {
        given(networkRegistrationService.register(any(CreateNetworkRequest.class)))
                .willReturn(createResponse());

        String request = """
                {
                    "ciName": "운영 스위치 01",
                    "ciTypeId": 1,
                    "environment": "PROD",
                    "hostname": "switch-prod-01",
                    "manufacturer": "Cisco",
                    "modelName": "Catalyst 9300",
                    "managementIp": "192.168.10.21",
                    "switchLayer": "L3",
                    "portCount": 48,
                    "poeSupported": true,
                    "vlanSupported": true,
                    "stackingSupported": false
                }
                """;

        mockMvc.perform(post("/api/networks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.configurationItem.id").value(100))
                .andExpect(jsonPath("$.data.configurationItem.ciCode")
                        .value("CI-000101"))
                .andExpect(jsonPath("$.data.configurationItem.ciTypeCode")
                        .value("SWITCH"))
                .andExpect(jsonPath("$.data.networkDetail.hostname")
                        .value("switch-prod-01"))
                .andExpect(jsonPath("$.data.switchDetail.switchLayer")
                        .value("L3"))
                .andExpect(jsonPath("$.data.switchDetail.portCount")
                        .value(48))
                .andExpect(jsonPath("$.data.routerDetail").doesNotExist())
                .andExpect(jsonPath("$.data.firewallDetail").doesNotExist());

        then(networkRegistrationService).should()
                .register(any(CreateNetworkRequest.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void register_USER는_Network장비를_등록할_수_없다() throws Exception {
        String request = """
                {
                    "ciName": "운영 스위치 01",
                    "ciTypeId": 1,
                    "hostname": "switch-prod-01",
                    "switchLayer": "L3",
                    "portCount": 48
                }
                """;

        mockMvc.perform(post("/api/networks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        then(networkRegistrationService).should(never())
                .register(any(CreateNetworkRequest.class));
    }

    @Test
    void register_인증되지_않은_사용자는_등록할_수_없다() throws Exception {
        String request = """
                {
                    "ciName": "운영 스위치 01",
                    "ciTypeId": 1,
                    "hostname": "switch-prod-01",
                    "switchLayer": "L3",
                    "portCount": 48
                }
                """;

        mockMvc.perform(post("/api/networks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(networkRegistrationService).should(never())
                .register(any(CreateNetworkRequest.class));
    }

    @Test
    @WithMockUser(roles = "PM")
    void register_ciName이_누락되면_400을_반환한다() throws Exception {
        String request = """
                {
                    "ciTypeId": 1,
                    "hostname": "switch-prod-01",
                    "switchLayer": "L3",
                    "portCount": 48
                }
                """;

        mockMvc.perform(post("/api/networks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(networkRegistrationService).should(never())
                .register(any(CreateNetworkRequest.class));
    }

    @Test
    @WithMockUser(roles = "PM")
    void register_hostname이_누락되면_400을_반환한다() throws Exception {
        String request = """
                {
                    "ciName": "운영 스위치 01",
                    "ciTypeId": 1,
                    "switchLayer": "L3",
                    "portCount": 48
                }
                """;

        mockMvc.perform(post("/api/networks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(networkRegistrationService).should(never())
                .register(any(CreateNetworkRequest.class));
    }

    private NetworkRegistrationResponse createResponse() {
        ConfigurationItemResponse ciResponse =
                ConfigurationItemResponse.builder()
                        .id(100L)
                        .ciCode("CI-000101")
                        .ciName("운영 스위치 01")
                        .ciTypeId(1L)
                        .ciTypeCode("SWITCH")
                        .ciTypeName("스위치")
                        .status(CiStatus.PLANNED)
                        .environment(CiEnvironment.PROD)
                        .build();

        NetworkRegistrationResponse.NetworkDetailResponse networkDetail =
                NetworkRegistrationResponse.NetworkDetailResponse.builder()
                        .hostname("switch-prod-01")
                        .manufacturer("Cisco")
                        .modelName("Catalyst 9300")
                        .managementIp("192.168.10.21")
                        .build();

        NetworkRegistrationResponse.SwitchDetailResponse switchDetail =
                NetworkRegistrationResponse.SwitchDetailResponse.builder()
                        .switchLayer("L3")
                        .portCount(48)
                        .poeSupported(true)
                        .vlanSupported(true)
                        .stackingSupported(false)
                        .build();

        return NetworkRegistrationResponse.builder()
                .configurationItem(ciResponse)
                .networkDetail(networkDetail)
                .switchDetail(switchDetail)
                .build();
    }
}


package com.seos.cmdb.network.controller;

import com.seos.pmis.auth.service.UserSessionService;
import com.seos.cmdb.network.dto.request.UpdateNetworkDetailRequest;
import com.seos.cmdb.network.dto.response.NetworkRegistrationResponse;
import com.seos.cmdb.network.service.NetworkDetailUpdateService;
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

import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.never;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(NetworkDetailUpdateController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class NetworkDetailUpdateControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private NetworkDetailUpdateService networkDetailUpdateService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    @Test
    @WithMockUser(roles = "USER")
    void updateNetworkDetail_USER는_네트워크_상세정보를_수정할_수_있다()
            throws Exception {
        given(networkDetailUpdateService.updateNetworkDetail(
                org.mockito.ArgumentMatchers.eq(100L),
                org.mockito.ArgumentMatchers.any(UpdateNetworkDetailRequest.class)
        )).willReturn(NetworkRegistrationResponse.builder().build());

        mockMvc.perform(put("/api/configuration-items/100/network-detail")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "hostname": "switch-01"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(networkDetailUpdateService).should()
                .updateNetworkDetail(
                        org.mockito.ArgumentMatchers.eq(100L),
                        org.mockito.ArgumentMatchers.any(UpdateNetworkDetailRequest.class)
                );
    }

    @Test
    @WithMockUser(roles = "PM")
    void updateNetworkDetail_PM은_USER_권한을_상속하여_수정할_수_있다()
            throws Exception {
        given(networkDetailUpdateService.updateNetworkDetail(
                org.mockito.ArgumentMatchers.eq(100L),
                org.mockito.ArgumentMatchers.any(UpdateNetworkDetailRequest.class)
        )).willReturn(NetworkRegistrationResponse.builder().build());

        mockMvc.perform(put("/api/configuration-items/100/network-detail")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "hostname": "switch-01"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(networkDetailUpdateService).should()
                .updateNetworkDetail(
                        org.mockito.ArgumentMatchers.eq(100L),
                        org.mockito.ArgumentMatchers.any(UpdateNetworkDetailRequest.class)
                );
    }

    @Test
    @WithMockUser(roles = "GUEST")
    void updateNetworkDetail_수정_권한이_없는_사용자는_수정할_수_없다()
            throws Exception {
        mockMvc.perform(put("/api/configuration-items/100/network-detail")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "hostname": "switch-01"
                                }
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        then(networkDetailUpdateService).should(never())
                .updateNetworkDetail(
                        org.mockito.ArgumentMatchers.eq(100L),
                        org.mockito.ArgumentMatchers.any(UpdateNetworkDetailRequest.class)
                );
    }

    @Test
    void updateNetworkDetail_인증되지_않은_사용자는_수정할_수_없다()
            throws Exception {
        mockMvc.perform(put("/api/configuration-items/100/network-detail")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "hostname": "switch-01"
                                }
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(networkDetailUpdateService).should(never())
                .updateNetworkDetail(
                        org.mockito.ArgumentMatchers.eq(100L),
                        org.mockito.ArgumentMatchers.any(UpdateNetworkDetailRequest.class)
                );
    }

    @Test
    @WithMockUser(roles = "USER")
    void updateNetworkDetail_hostname이_누락되면_400을_반환한다()
            throws Exception {
        mockMvc.perform(put("/api/configuration-items/100/network-detail")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "manufacturer": "Cisco"
                                }
                                """))
                .andExpect(status().isBadRequest());

        then(networkDetailUpdateService).should(never())
                .updateNetworkDetail(
                        org.mockito.ArgumentMatchers.eq(100L),
                        org.mockito.ArgumentMatchers.any(UpdateNetworkDetailRequest.class)
                );
    }
}

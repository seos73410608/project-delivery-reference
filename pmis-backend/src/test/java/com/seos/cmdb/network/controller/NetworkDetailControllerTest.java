
package com.seos.cmdb.network.controller;

import com.seos.pmis.auth.service.UserSessionService;
import com.seos.cmdb.network.dto.response.NetworkRegistrationResponse;
import com.seos.cmdb.network.service.NetworkDetailQueryService;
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
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.never;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(NetworkDetailController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class NetworkDetailControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private NetworkDetailQueryService networkDetailQueryService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    @Test
    @WithMockUser(roles = "USER")
    void getNetworkDetail_USER는_네트워크_상세정보를_조회할_수_있다()
            throws Exception {
        given(networkDetailQueryService.getNetworkDetail(100L))
                .willReturn(NetworkRegistrationResponse.builder().build());

        mockMvc.perform(get("/api/configuration-items/100/network-detail"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(networkDetailQueryService).should().getNetworkDetail(100L);
    }

    @Test
    @WithMockUser(roles = "PM")
    void getNetworkDetail_PM은_USER_권한을_상속하여_조회할_수_있다()
            throws Exception {
        given(networkDetailQueryService.getNetworkDetail(100L))
                .willReturn(NetworkRegistrationResponse.builder().build());

        mockMvc.perform(get("/api/configuration-items/100/network-detail"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(networkDetailQueryService).should().getNetworkDetail(100L);
    }

    @Test
    @WithMockUser(roles = "GUEST")
    void getNetworkDetail_조회_권한이_없는_사용자는_조회할_수_없다()
            throws Exception {
        mockMvc.perform(get("/api/configuration-items/100/network-detail"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        then(networkDetailQueryService).should(never())
                .getNetworkDetail(100L);
    }

    @Test
    void getNetworkDetail_인증되지_않은_사용자는_조회할_수_없다()
            throws Exception {
        mockMvc.perform(get("/api/configuration-items/100/network-detail"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(networkDetailQueryService).should(never())
                .getNetworkDetail(100L);
    }
}

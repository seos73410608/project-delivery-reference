
package com.seos.cmdb.database.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.service.DatabaseInstanceStatusChangeService;
import com.seos.pmis.auth.security.filter.JwtAuthenticationFilter;
import com.seos.pmis.auth.security.handler.JwtAccessDeniedHandler;
import com.seos.pmis.auth.security.handler.JwtAuthenticationEntryPoint;
import com.seos.pmis.auth.security.jwt.JwtProvider;
import com.seos.pmis.auth.service.CustomUserDetailsService;
import com.seos.pmis.auth.service.UserSessionService;
import com.seos.pmis.config.security.SecurityConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DatabaseInstanceStatusChangeController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAuthenticationEntryPoint.class,
        JwtAccessDeniedHandler.class
})
class DatabaseInstanceStatusChangeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private DatabaseInstanceStatusChangeService databaseInstanceStatusChangeService;

    @MockitoBean
    private UserSessionService userSessionService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    @DisplayName("PM은 데이터베이스 인스턴스 상태를 변경할 수 있다")
    void changeStatus_asPm_success() throws Exception {
        DatabaseInstanceResponse response = DatabaseInstanceResponse.builder()
                .id(1L)
                .instanceName("PMIS-DB-INSTANCE")
                .dbmsProduct("PostgreSQL")
                .status(DatabaseStatus.INACTIVE)
                .build();

        when(databaseInstanceStatusChangeService.changeStatus(
                eq(1L),
                any()
        )).thenReturn(response);

        mockMvc.perform(patch("/api/database-instances/1/status")
                        .with(user("pm").roles("PM"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "INACTIVE"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.status").value("INACTIVE"));

        verify(databaseInstanceStatusChangeService).changeStatus(eq(1L), any());
    }

    @Test
    @DisplayName("USER는 데이터베이스 인스턴스 상태를 변경할 수 없다")
    void changeStatus_asUser_forbidden() throws Exception {
        mockMvc.perform(patch("/api/database-instances/1/status")
                        .with(user("user").roles("USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "INACTIVE"
                                }
                                """))
                .andExpect(status().isForbidden());

        verifyNoInteractions(databaseInstanceStatusChangeService);
    }

    @Test
    @DisplayName("인증되지 않은 사용자는 데이터베이스 인스턴스 상태를 변경할 수 없다")
    void changeStatus_unauthenticated_unauthorized() throws Exception {
        mockMvc.perform(patch("/api/database-instances/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "INACTIVE"
                                }
                                """))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(databaseInstanceStatusChangeService);
    }

    @Test
    @DisplayName("변경할 상태가 누락되면 400 오류를 반환한다")
    void changeStatus_missingStatus_badRequest() throws Exception {
        mockMvc.perform(patch("/api/database-instances/1/status")
                        .with(user("pm").roles("PM"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(databaseInstanceStatusChangeService);
    }

    @Test
    @DisplayName("유효하지 않은 상태값이면 400 오류를 반환한다")
    void changeStatus_invalidStatus_badRequest() throws Exception {
        mockMvc.perform(patch("/api/database-instances/1/status")
                        .with(user("pm").roles("PM"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "UNKNOWN"
                                }
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(databaseInstanceStatusChangeService);
    }
}

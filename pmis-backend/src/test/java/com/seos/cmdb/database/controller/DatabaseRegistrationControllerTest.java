package com.seos.cmdb.database.controller;

import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.service.DatabaseRegistrationService;
import com.seos.pmis.auth.security.filter.JwtAuthenticationFilter;
import com.seos.pmis.auth.security.handler.JwtAccessDeniedHandler;
import com.seos.pmis.auth.security.handler.JwtAuthenticationEntryPoint;
import com.seos.pmis.auth.security.jwt.JwtProvider;
import com.seos.pmis.auth.service.CustomUserDetailsService;
import com.seos.pmis.auth.service.UserSessionService;
import com.seos.pmis.config.security.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.never;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DatabaseRegistrationController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class DatabaseRegistrationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DatabaseRegistrationService databaseRegistrationService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    @Test
    @WithMockUser(roles = "PM")
    void register_PM은_데이터베이스를_등록할_수_있다()
            throws Exception {

        given(databaseRegistrationService.register(
                eq(1L),
                any()
        )).willReturn(createResponse());

        mockMvc.perform(post(
                        "/api/database-instances/1/databases")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(10))
                .andExpect(jsonPath("$.data.databaseInstanceId").value(1))
                .andExpect(jsonPath("$.data.instanceName")
                        .value("PMIS-DB-01"))
                .andExpect(jsonPath("$.data.databaseName").value("pmis"))
                .andExpect(jsonPath("$.data.importance")
                        .value("CRITICAL"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"));

        then(databaseRegistrationService).should()
                .register(eq(1L), any());
    }

    @Test
    @WithMockUser(roles = "USER")
    void register_USER는_데이터베이스를_등록할_수_없다()
            throws Exception {

        mockMvc.perform(post(
                        "/api/database-instances/1/databases")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseRegistrationService).should(never())
                .register(eq(1L), any());
    }

    @Test
    void register_인증되지_않은_사용자는_등록할_수_없다()
            throws Exception {

        mockMvc.perform(post(
                        "/api/database-instances/1/databases")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseRegistrationService).should(never())
                .register(eq(1L), any());
    }

    @Test
    @WithMockUser(roles = "PM")
    void register_databaseName이_누락되면_400을_반환한다()
            throws Exception {

        String request = """
                {
                    "purpose": "PMIS Database",
                    "importance": "CRITICAL",
                    "status": "ACTIVE",
                    "description": "Production database"
                }
                """;

        mockMvc.perform(post(
                        "/api/database-instances/1/databases")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseRegistrationService).should(never())
                .register(eq(1L), any());
    }

    @Test
    @WithMockUser(roles = "PM")
    void register_importance가_누락되면_400을_반환한다()
            throws Exception {

        String request = """
                {
                    "databaseName": "pmis",
                    "purpose": "PMIS Database",
                    "status": "ACTIVE",
                    "description": "Production database"
                }
                """;

        mockMvc.perform(post(
                        "/api/database-instances/1/databases")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseRegistrationService).should(never())
                .register(eq(1L), any());
    }

    private String createRequest() {
        return """
                {
                    "databaseName": "pmis",
                    "purpose": "PMIS Database",
                    "importance": "CRITICAL",
                    "status": "ACTIVE",
                    "description": "Production database"
                }
                """;
    }

    private DatabaseResponse createResponse() {
        return DatabaseResponse.builder()
                .id(10L)
                .databaseInstanceId(1L)
                .instanceName("PMIS-DB-01")
                .databaseName("pmis")
                .purpose("PMIS Database")
                .importance(DatabaseImportance.CRITICAL)
                .status(DatabaseStatus.ACTIVE)
                .description("Production database")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }
}
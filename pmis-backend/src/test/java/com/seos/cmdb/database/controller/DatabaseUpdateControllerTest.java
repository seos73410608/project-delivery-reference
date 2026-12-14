package com.seos.cmdb.database.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.seos.cmdb.database.dto.request.UpdateDatabaseRequest;
import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.service.DatabaseUpdateService;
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
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DatabaseUpdateController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAuthenticationEntryPoint.class,
        JwtAccessDeniedHandler.class
})
class DatabaseUpdateControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private DatabaseUpdateService databaseUpdateService;

    @MockitoBean
    private UserSessionService userSessionService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void update_withPmRole_returnsOk() throws Exception {
        UpdateDatabaseRequest request = createRequest();

        DatabaseResponse response = DatabaseResponse.builder()
                .id(1L)
                .databaseInstanceId(10L)
                .instanceName("ORACLE-PROD-01")
                .databaseName("PMIS")
                .purpose("PMIS 운영 데이터")
                .importance(DatabaseImportance.CRITICAL)
                .status(DatabaseStatus.ACTIVE)
                .description("운영 데이터베이스")
                .build();

        given(databaseUpdateService.update(eq(1L), any(UpdateDatabaseRequest.class)))
                .willReturn(response);

        mockMvc.perform(put("/api/databases/1")
                        .with(user("pm").roles("PM"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.databaseName").value("PMIS"));

        verify(databaseUpdateService).update(eq(1L), any(UpdateDatabaseRequest.class));
    }

    @Test
    void update_withUserRole_returnsForbidden() throws Exception {
        mockMvc.perform(put("/api/databases/1")
                        .with(user("user").roles("USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest())))
                .andExpect(status().isForbidden());
    }

    @Test
    void update_withoutAuthentication_returnsUnauthorized() throws Exception {
        mockMvc.perform(put("/api/databases/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest())))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void update_withoutDatabaseName_returnsBadRequest() throws Exception {
        mockMvc.perform(put("/api/databases/1")
                        .with(user("pm").roles("PM"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "purpose": "PMIS 운영 데이터",
                                  "importance": "CRITICAL",
                                  "status": "ACTIVE",
                                  "description": "운영 데이터베이스"
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void update_withoutImportance_returnsBadRequest() throws Exception {
        mockMvc.perform(put("/api/databases/1")
                        .with(user("pm").roles("PM"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "databaseName": "PMIS",
                                  "purpose": "PMIS 운영 데이터",
                                  "status": "ACTIVE",
                                  "description": "운영 데이터베이스"
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void update_withoutStatus_returnsBadRequest() throws Exception {
        mockMvc.perform(put("/api/databases/1")
                        .with(user("pm").roles("PM"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "databaseName": "PMIS",
                                  "purpose": "PMIS 운영 데이터",
                                  "importance": "CRITICAL",
                                  "description": "운영 데이터베이스"
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    private UpdateDatabaseRequest createRequest() throws Exception {
        String json = """
                {
                  "databaseName": "PMIS",
                  "purpose": "PMIS 운영 데이터",
                  "importance": "CRITICAL",
                  "status": "ACTIVE",
                  "description": "운영 데이터베이스"
                }
                """;

        return objectMapper.readValue(json, UpdateDatabaseRequest.class);
    }
}
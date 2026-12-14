
package com.seos.cmdb.database.controller;

import com.seos.pmis.auth.service.UserSessionService;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.service.DatabaseInstanceUpdateService;
import com.seos.common.exception.BusinessException;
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

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.never;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DatabaseInstanceUpdateController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class DatabaseInstanceUpdateControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DatabaseInstanceUpdateService databaseInstanceUpdateService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    @Test
    @WithMockUser(roles = "PM")
    void update_PM은_데이터베이스_인스턴스를_수정할_수_있다()
            throws Exception {

        given(databaseInstanceUpdateService.update(
                eq(1L),
                any()
        )).willReturn(createResponse());

        mockMvc.perform(put("/api/database-instances/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.instanceName")
                        .value("PMIS-DB-02"))
                .andExpect(jsonPath("$.data.dbmsVersion").value("19"))
                .andExpect(jsonPath("$.data.environment").value("PROD"))
                .andExpect(jsonPath("$.data.importance").value("CRITICAL"));

        then(databaseInstanceUpdateService).should()
                .update(eq(1L), any());
    }

    @Test
    @WithMockUser(roles = "USER")
    void update_USER는_데이터베이스_인스턴스를_수정할_수_없다()
            throws Exception {

        mockMvc.perform(put("/api/database-instances/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceUpdateService).should(never())
                .update(eq(1L), any());
    }

    @Test
    void update_인증되지_않은_사용자는_수정할_수_없다()
            throws Exception {

        mockMvc.perform(put("/api/database-instances/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceUpdateService).should(never())
                .update(eq(1L), any());
    }

    @Test
    @WithMockUser(roles = "PM")
    void update_instanceName이_누락되면_400을_반환한다()
            throws Exception {

        String request = """
                {
                    "dbmsProduct": "PostgreSQL",
                    "environment": "PROD",
                    "importance": "HIGH",
                    "status": "ACTIVE"
                }
                """;

        mockMvc.perform(put("/api/database-instances/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceUpdateService).should(never())
                .update(eq(1L), any());
    }

    @Test
    @WithMockUser(roles = "PM")
    void update_environment가_누락되면_400을_반환한다()
            throws Exception {

        String request = """
                {
                    "instanceName": "PMIS-DB-02",
                    "dbmsProduct": "PostgreSQL",
                    "importance": "HIGH",
                    "status": "ACTIVE"
                }
                """;

        mockMvc.perform(put("/api/database-instances/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceUpdateService).should(never())
                .update(eq(1L), any());
    }

    @Test
    @WithMockUser(roles = "PM")
    void update_미폐기_하위데이터베이스가_있으면_409를_반환한다()
            throws Exception {

        given(databaseInstanceUpdateService.update(eq(1L), any()))
                .willThrow(new BusinessException(
                        DatabaseErrorCode.DATABASE_INSTANCE_HAS_NON_RETIRED_DATABASES
                ));

        String request = """
                {
                    "instanceName": "PMIS-DB-02",
                    "dbmsProduct": "PostgreSQL",
                    "environment": "PROD",
                    "importance": "CRITICAL",
                    "status": "RETIRED"
                }
                """;

        mockMvc.perform(put("/api/database-instances/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("CMDB_DATABASE_008"));

        then(databaseInstanceUpdateService).should()
                .update(eq(1L), any());
    }

    @Test
    @WithMockUser(roles = "PM")
    void update_허용되지_않은_상태변경이면_400을_반환한다()
            throws Exception {

        given(databaseInstanceUpdateService.update(eq(1L), any()))
                .willThrow(new BusinessException(
                        DatabaseErrorCode.INVALID_DATABASE_STATUS_TRANSITION
                ));

        String request = """
                {
                    "instanceName": "PMIS-DB-02",
                    "dbmsProduct": "PostgreSQL",
                    "environment": "PROD",
                    "importance": "CRITICAL",
                    "status": "ACTIVE"
                }
                """;

        mockMvc.perform(put("/api/database-instances/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("CMDB_DATABASE_007"));

        then(databaseInstanceUpdateService).should()
                .update(eq(1L), any());
    }

    private String createRequest() {
        return """
                {
                    "instanceName": "PMIS-DB-02",
                    "dbmsProduct": "PostgreSQL",
                    "dbmsVersion": "19",
                    "environment": "PROD",
                    "importance": "CRITICAL",
                    "status": "ACTIVE",
                    "description": "Production database"
                }
                """;
    }

    private DatabaseInstanceResponse createResponse() {
        return DatabaseInstanceResponse.builder()
                .id(1L)
                .instanceName("PMIS-DB-02")
                .dbmsProduct("PostgreSQL")
                .dbmsVersion("19")
                .environment(CiEnvironment.PROD)
                .importance(DatabaseImportance.CRITICAL)
                .status(DatabaseStatus.ACTIVE)
                .description("Production database")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }
}

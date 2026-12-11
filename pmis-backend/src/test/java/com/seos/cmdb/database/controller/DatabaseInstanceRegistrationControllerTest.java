
package com.seos.cmdb.database.controller;

import com.seos.pmis.auth.service.UserSessionService;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.request.CreateDatabaseInstanceRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceRegistrationResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.service.DatabaseInstanceRegistrationService;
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

@WebMvcTest(DatabaseInstanceRegistrationController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class DatabaseInstanceRegistrationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DatabaseInstanceRegistrationService databaseInstanceRegistrationService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    @Test
    @WithMockUser(roles = "PM")
    void register_PM은_데이터베이스_인스턴스를_등록할_수_있다() throws Exception {
        given(databaseInstanceRegistrationService.register(
                any(CreateDatabaseInstanceRequest.class)
        )).willReturn(createResponse());

        String request = """
                {
                    "instanceName": "PMIS-DB-01",
                    "dbmsProduct": "PostgreSQL",
                    "dbmsVersion": "18.6",
                    "environment": "PROD",
                    "importance": "CRITICAL",
                    "status": "ACTIVE",
                    "description": "운영 데이터베이스 인스턴스"
                }
                """;

        mockMvc.perform(post("/api/database-instances")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(100))
                .andExpect(jsonPath("$.data.instanceName").value("PMIS-DB-01"))
                .andExpect(jsonPath("$.data.dbmsProduct").value("PostgreSQL"))
                .andExpect(jsonPath("$.data.dbmsVersion").value("18.6"))
                .andExpect(jsonPath("$.data.environment").value("PROD"))
                .andExpect(jsonPath("$.data.importance").value("CRITICAL"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.ciId").doesNotExist());

        then(databaseInstanceRegistrationService).should()
                .register(any(CreateDatabaseInstanceRequest.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void register_USER는_데이터베이스_인스턴스를_등록할_수_없다() throws Exception {
        String request = validRequest();

        mockMvc.perform(post("/api/database-instances")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceRegistrationService).should(never())
                .register(any(CreateDatabaseInstanceRequest.class));
    }

    @Test
    void register_인증되지_않은_사용자는_등록할_수_없다() throws Exception {
        String request = validRequest();

        mockMvc.perform(post("/api/database-instances")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceRegistrationService).should(never())
                .register(any(CreateDatabaseInstanceRequest.class));
    }

    @Test
    @WithMockUser(roles = "PM")
    void register_instanceName이_누락되면_400을_반환한다() throws Exception {
        String request = """
                {
                    "dbmsProduct": "PostgreSQL",
                    "environment": "PROD",
                    "importance": "CRITICAL",
                    "status": "ACTIVE"
                }
                """;

        mockMvc.perform(post("/api/database-instances")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceRegistrationService).should(never())
                .register(any(CreateDatabaseInstanceRequest.class));
    }

    @Test
    @WithMockUser(roles = "PM")
    void register_dbmsProduct가_누락되면_400을_반환한다() throws Exception {
        String request = """
                {
                    "instanceName": "PMIS-DB-01",
                    "environment": "PROD",
                    "importance": "CRITICAL",
                    "status": "ACTIVE"
                }
                """;

        mockMvc.perform(post("/api/database-instances")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceRegistrationService).should(never())
                .register(any(CreateDatabaseInstanceRequest.class));
    }

    private String validRequest() {
        return """
                {
                    "instanceName": "PMIS-DB-01",
                    "dbmsProduct": "PostgreSQL",
                    "dbmsVersion": "18.6",
                    "environment": "PROD",
                    "importance": "CRITICAL",
                    "status": "ACTIVE"
                }
                """;
    }

    private DatabaseInstanceRegistrationResponse createResponse() {
        return DatabaseInstanceRegistrationResponse.builder()
                .id(100L)
                .instanceName("PMIS-DB-01")
                .dbmsProduct("PostgreSQL")
                .dbmsVersion("18.6")
                .environment(CiEnvironment.PROD)
                .importance(DatabaseImportance.CRITICAL)
                .status(DatabaseStatus.ACTIVE)
                .description("운영 데이터베이스 인스턴스")
                .build();
    }
}

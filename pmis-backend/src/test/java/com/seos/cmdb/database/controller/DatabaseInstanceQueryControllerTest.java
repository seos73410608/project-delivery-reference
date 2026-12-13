package com.seos.cmdb.database.controller;

import com.seos.pmis.auth.service.UserSessionService;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.service.DatabaseInstanceQueryService;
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
import java.util.List;
import java.util.Optional;

import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.never;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DatabaseInstanceQueryController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class DatabaseInstanceQueryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DatabaseInstanceQueryService databaseInstanceQueryService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    @Test
    @WithMockUser(roles = "USER")
    void findAll_USER는_데이터베이스_인스턴스_목록을_조회할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.findAll())
                .willReturn(List.of(createResponse()));

        mockMvc.perform(get("/api/database-instances")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].id").value(1))
                .andExpect(jsonPath("$.data[0].instanceName")
                        .value("PMIS-DB-01"))
                .andExpect(jsonPath("$.data[0].dbmsProduct")
                        .value("PostgreSQL"))
                .andExpect(jsonPath("$.data[0].environment").value("DEV"));

        then(databaseInstanceQueryService).should().findAll();
    }

    @Test
    @WithMockUser(roles = "USER")
    void findAll_environment로_데이터베이스_인스턴스를_검색할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.findByEnvironment(CiEnvironment.DEV))
                .willReturn(List.of(createResponse()));

        mockMvc.perform(get("/api/database-instances")
                        .param("environment", "DEV")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].environment").value("DEV"));

        then(databaseInstanceQueryService).should()
                .findByEnvironment(CiEnvironment.DEV);
    }

    @Test
    @WithMockUser(roles = "USER")
    void findAll_status로_데이터베이스_인스턴스를_검색할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.findByStatus(DatabaseStatus.ACTIVE))
                .willReturn(List.of(createResponse()));

        mockMvc.perform(get("/api/database-instances")
                        .param("status", "ACTIVE")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].status").value("ACTIVE"));

        then(databaseInstanceQueryService).should()
                .findByStatus(DatabaseStatus.ACTIVE);
    }

    @Test
    @WithMockUser(roles = "USER")
    void findAll_keyword로_데이터베이스_인스턴스를_검색할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.searchByInstanceName("PMIS"))
                .willReturn(List.of(createResponse()));

        mockMvc.perform(get("/api/database-instances")
                        .param("keyword", "PMIS")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].instanceName")
                        .value("PMIS-DB-01"));

        then(databaseInstanceQueryService).should()
                .searchByInstanceName("PMIS");
    }

    @Test
    @WithMockUser(roles = "USER")
    void findById_USER는_데이터베이스_인스턴스_상세를_조회할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.findById(1L))
                .willReturn(Optional.of(createResponse()));

        mockMvc.perform(get("/api/database-instances/1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.instanceName")
                        .value("PMIS-DB-01"));

        then(databaseInstanceQueryService).should().findById(1L);
    }

    @Test
    @WithMockUser(roles = "USER")
    void findById_존재하지_않는_인스턴스는_404를_반환한다()
            throws Exception {

        given(databaseInstanceQueryService.findById(999L))
                .willReturn(Optional.empty());

        mockMvc.perform(get("/api/database-instances/999")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceQueryService).should().findById(999L);
    }

    @Test
    @WithMockUser(roles = "USER")
    void findByConfigurationItemId_CI로_연결된_인스턴스를_조회할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.findByConfigurationItemId(10L))
                .willReturn(Optional.of(createResponse()));

        mockMvc.perform(get("/api/database-instances/ci/10")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.ciId").value(10))
                .andExpect(jsonPath("$.data.ciTypeCode").value("DATABASE"));

        then(databaseInstanceQueryService).should()
                .findByConfigurationItemId(10L);
    }

    @Test
    @WithMockUser(roles = "PM")
    void findAll_PM도_데이터베이스_인스턴스를_조회할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.findAll())
                .willReturn(List.of(createResponse()));

        mockMvc.perform(get("/api/database-instances")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(databaseInstanceQueryService).should().findAll();
    }

    @Test
    @WithMockUser(roles = "GUEST")
    void findAll_GUEST는_데이터베이스_인스턴스를_조회할_수_없다()
                    throws Exception {

            mockMvc.perform(get("/api/database-instances")
                            .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

            then(databaseInstanceQueryService).shouldHaveNoInteractions();
    }

    @Test
    void findAll_인증되지_않은_사용자는_조회할_수_없다()
            throws Exception {

        mockMvc.perform(get("/api/database-instances")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceQueryService).shouldHaveNoInteractions();
    }

    private DatabaseInstanceResponse createResponse() {
        return DatabaseInstanceResponse.builder()
                .id(1L)
                .instanceName("PMIS-DB-01")
                .dbmsProduct("PostgreSQL")
                .dbmsVersion("18")
                .environment(CiEnvironment.DEV)
                .importance(DatabaseImportance.HIGH)
                .status(DatabaseStatus.ACTIVE)
                .description("PMIS development database")
                .ciId(10L)
                .ciCode("CI-000010")
                .ciName("PMIS Database")
                .ciTypeId(5L)
                .ciTypeCode("DATABASE")
                .ciTypeName("Database")
                .ciStatus(CiStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }
}
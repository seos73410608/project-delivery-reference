
package com.seos.cmdb.database.controller;

import com.seos.pmis.auth.service.UserSessionService;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.database.dto.request.SearchDatabaseInstanceRequest;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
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
    void search_USER는_데이터베이스_인스턴스_페이지_목록을_조회할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.search(
                any(SearchDatabaseInstanceRequest.class)
        )).willReturn(createPage());

        mockMvc.perform(get("/api/database-instances")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content[0].id").value(1))
                .andExpect(jsonPath("$.data.content[0].instanceName")
                        .value("PMIS-DB-01"))
                .andExpect(jsonPath("$.data.content[0].dbmsProduct")
                        .value("PostgreSQL"))
                .andExpect(jsonPath("$.data.content[0].environment")
                        .value("DEV"))
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.totalPages").value(1))
                .andExpect(jsonPath("$.data.number").value(0))
                .andExpect(jsonPath("$.data.size").value(20));

        then(databaseInstanceQueryService)
                .should().search(any(SearchDatabaseInstanceRequest.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void search_복합조건과_페이징_정렬_파라미터를_전달한다()
            throws Exception {

        given(databaseInstanceQueryService.search(
                any(SearchDatabaseInstanceRequest.class)
        )).willReturn(createPage());

        mockMvc.perform(get("/api/database-instances")
                        .param("keyword", "PMIS")
                        .param("environment", "DEV")
                        .param("status", "ACTIVE")
                        .param("page", "2")
                        .param("size", "5")
                        .param("sortBy", "instanceName")
                        .param("direction", "DESC")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        org.mockito.ArgumentCaptor<SearchDatabaseInstanceRequest> captor =
                org.mockito.ArgumentCaptor.forClass(
                        SearchDatabaseInstanceRequest.class
                );

        then(databaseInstanceQueryService).should().search(captor.capture());

        SearchDatabaseInstanceRequest request = captor.getValue();

        assertEquals("PMIS", request.getKeyword());
        assertEquals(CiEnvironment.DEV, request.getEnvironment());
        assertEquals(DatabaseStatus.ACTIVE, request.getStatus());
        assertEquals(2, request.getPage());
        assertEquals(5, request.getSize());
        assertEquals("instanceName", request.getSortBy());
        assertEquals("DESC", request.getDirection());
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
    void search_PM도_데이터베이스_인스턴스를_조회할_수_있다()
            throws Exception {

        given(databaseInstanceQueryService.search(
                any(SearchDatabaseInstanceRequest.class)
        )).willReturn(createPage());

        mockMvc.perform(get("/api/database-instances")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(databaseInstanceQueryService)
                .should().search(any(SearchDatabaseInstanceRequest.class));
    }

    @Test
    @WithMockUser(roles = "GUEST")
    void search_GUEST는_데이터베이스_인스턴스를_조회할_수_없다()
            throws Exception {

        mockMvc.perform(get("/api/database-instances")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceQueryService).shouldHaveNoInteractions();
    }

    @Test
    void search_인증되지_않은_사용자는_조회할_수_없다()
            throws Exception {

        mockMvc.perform(get("/api/database-instances")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(databaseInstanceQueryService).shouldHaveNoInteractions();
    }

    private Page<DatabaseInstanceResponse> createPage() {
        return new PageImpl<>(
                List.of(createResponse()),
                PageRequest.of(0, 20),
                1
        );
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

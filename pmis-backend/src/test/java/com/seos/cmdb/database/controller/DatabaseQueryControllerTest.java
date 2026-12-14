package com.seos.cmdb.database.controller;

import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.service.DatabaseQueryService;
import com.seos.pmis.auth.security.filter.JwtAuthenticationFilter;
import com.seos.pmis.auth.security.handler.JwtAccessDeniedHandler;
import com.seos.pmis.auth.security.handler.JwtAuthenticationEntryPoint;
import com.seos.pmis.auth.security.jwt.JwtProvider;
import com.seos.pmis.auth.service.CustomUserDetailsService;
import com.seos.pmis.auth.service.UserSessionService;
import com.seos.pmis.config.security.SecurityConfig;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.common.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DatabaseQueryController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class DatabaseQueryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DatabaseQueryService databaseQueryService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    private DatabaseResponse createResponse() {
        return DatabaseResponse.builder()
                .id(10L)
                .databaseInstanceId(1L)
                .instanceName("PMIS-DB-INSTANCE")
                .databaseName("pmis")
                .purpose("PMIS 업무 데이터베이스")
                .importance(DatabaseImportance.CRITICAL)
                .status(DatabaseStatus.ACTIVE)
                .description("운영 데이터베이스")
                .build();
    }

    @Test
    @DisplayName("전체 및 복합 조건으로 데이터베이스 목록을 조회한다")
    void search_success() throws Exception {
        // given
        DatabaseResponse response = createResponse();

        when(databaseQueryService.search(
                1L,
                DatabaseImportance.CRITICAL,
                DatabaseStatus.ACTIVE,
                "pmis"
        )).thenReturn(List.of(response));

        // when & then
        mockMvc.perform(get("/api/databases")
                        .param("databaseInstanceId", "1")
                        .param("importance", "CRITICAL")
                        .param("status", "ACTIVE")
                        .param("keyword", "pmis")
                        .with(user("user").roles("USER"))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(10))
                .andExpect(jsonPath("$.data[0].databaseInstanceId").value(1))
                .andExpect(jsonPath("$.data[0].databaseName").value("pmis"))
                .andExpect(jsonPath("$.data[0].importance").value("CRITICAL"))
                .andExpect(jsonPath("$.data[0].status").value("ACTIVE"));

        verify(databaseQueryService).search(
                1L,
                DatabaseImportance.CRITICAL,
                DatabaseStatus.ACTIVE,
                "pmis"
        );
    }

    @Test
    @DisplayName("검색 조건 없이 데이터베이스 목록을 조회한다")
    void search_withoutConditions() throws Exception {
        // given
        when(databaseQueryService.search(null, null, null, null))
                .thenReturn(List.of());

        // when & then
        mockMvc.perform(get("/api/databases")
                        .with(user("user").roles("USER"))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data").isEmpty());

        verify(databaseQueryService).search(null, null, null, null);
    }

    @Test
    @DisplayName("ID 기준으로 데이터베이스를 조회한다")
    void findById_success() throws Exception {
        // given
        when(databaseQueryService.findById(10L))
                .thenReturn(createResponse());

        // when & then
        mockMvc.perform(get("/api/databases/10")
                        .with(user("user").roles("USER"))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(10))
                .andExpect(jsonPath("$.data.databaseName").value("pmis"))
                .andExpect(jsonPath("$.data.databaseInstanceId").value(1));

        verify(databaseQueryService).findById(10L);
    }

    @Test
    @DisplayName("인스턴스 ID 기준으로 데이터베이스 목록을 조회한다")
    void findByDatabaseInstanceId_success() throws Exception {
        // given
        when(databaseQueryService.findByDatabaseInstanceId(1L))
                .thenReturn(List.of(createResponse()));

        // when & then
        mockMvc.perform(get("/api/database-instances/1/databases")
                        .with(user("user").roles("USER"))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(10))
                .andExpect(jsonPath("$.data[0].databaseName").value("pmis"));

        verify(databaseQueryService).findByDatabaseInstanceId(1L);
    }

    @Test
    @DisplayName("USER 권한으로 데이터베이스 조회가 가능하다")
    void search_userRole_success() throws Exception {
        // given
        when(databaseQueryService.search(null, null, null, null))
                .thenReturn(List.of());

        // when & then
        mockMvc.perform(get("/api/databases")
                        .with(user("user").roles("USER")))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("PM 권한으로 데이터베이스 조회가 가능하다")
    void search_pmRole_success() throws Exception {
        // given
        when(databaseQueryService.search(null, null, null, null))
                .thenReturn(List.of());

        // when & then
        mockMvc.perform(get("/api/databases")
                        .with(user("pm").roles("PM")))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("조회 권한이 없는 사용자는 접근할 수 없다")
    void search_guestRole_forbidden() throws Exception {
        // when & then
        mockMvc.perform(get("/api/databases")
                        .with(user("guest").roles("GUEST")))
                .andExpect(status().isForbidden());

        verifyNoInteractions(databaseQueryService);
    }

    @Test
    @DisplayName("인증되지 않은 사용자는 접근할 수 없다")
    void search_unauthenticated_unauthorized() throws Exception {
        // when & then
        mockMvc.perform(get("/api/databases"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(databaseQueryService);
    }

    @Test
    @DisplayName("잘못된 중요도 값으로 조회하면 400 오류를 반환한다")
    void search_invalidImportance_badRequest() throws Exception {
        // when & then
        mockMvc.perform(get("/api/databases")
                        .param("importance", "INVALID")
                        .with(user("user").roles("USER")))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(databaseQueryService);
    }

    @Test
    @DisplayName("잘못된 상태 값으로 조회하면 400 오류를 반환한다")
    void search_invalidStatus_badRequest() throws Exception {
        // when & then
        mockMvc.perform(get("/api/databases")
                        .param("status", "INVALID")
                        .with(user("user").roles("USER")))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(databaseQueryService);
    }

    @Test
    @DisplayName("존재하지 않는 인스턴스의 데이터베이스 조회 시 404 오류를 반환한다")
    void findByDatabaseInstanceId_notFound() throws Exception {
        // given
        when(databaseQueryService.findByDatabaseInstanceId(999L))
                .thenThrow(new BusinessException(
                        DatabaseErrorCode.DATABASE_INSTANCE_NOT_FOUND
                ));
    
        // when & then
        mockMvc.perform(get("/api/database-instances/999/databases")
                        .with(user("user").roles("USER"))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CMDB_DATABASE_002"));
    
        verify(databaseQueryService).findByDatabaseInstanceId(999L);
    }
}
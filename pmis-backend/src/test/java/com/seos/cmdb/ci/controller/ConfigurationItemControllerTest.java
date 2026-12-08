
package com.seos.cmdb.ci.controller;

import com.fasterxml.jackson.databind.node.NullNode;
import com.fasterxml.jackson.databind.node.TextNode;
import com.seos.pmis.auth.service.UserSessionService;
import com.seos.cmdb.ci.dto.request.ChangeConfigurationItemStatusRequest;
import com.seos.cmdb.ci.dto.request.CreateConfigurationItemRequest;
import com.seos.cmdb.ci.dto.request.UpdateConfigurationItemRequest;
import com.seos.cmdb.ci.dto.response.ConfigurationItemResponse;
import com.seos.cmdb.ci.dto.response.CiChangeHistoryResponse;
import com.seos.cmdb.ci.dto.response.CiChangeDetailResponse;
import com.seos.cmdb.ci.entity.CiChangeEventType;
import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.ci.service.CiChangeHistoryQueryService;
import com.seos.cmdb.ci.service.ConfigurationItemService;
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
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.OffsetDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.never;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ConfigurationItemController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAccessDeniedHandler.class,
        JwtAuthenticationEntryPoint.class
})
class ConfigurationItemControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ConfigurationItemService configurationItemService;

    @MockitoBean
    private CiChangeHistoryQueryService ciChangeHistoryQueryService;

    @MockitoBean
    private JwtProvider jwtProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private UserSessionService userSessionService;

    @Test
    @WithMockUser(roles = "PM")
    void create_PM은_CI를_생성할_수_있다() throws Exception {
        given(configurationItemService.create(any(CreateConfigurationItemRequest.class)))
                .willReturn(createResponse());

        String request = """
                {
                    "ciName": "금융결제원 업무 서버",
                    "ciTypeId": 1,
                    "environment": "PROD",
                    "location": "전산실",
                    "description": "업무 서비스 운영 서버"
                }
                """;

        mockMvc.perform(post("/api/configuration-items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.ciCode").value("CI-000001"))
                .andExpect(jsonPath("$.data.ciName").value("금융결제원 업무 서버"));

        then(configurationItemService).should()
                .create(any(CreateConfigurationItemRequest.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void search_USER는_CI_목록을_페이지로_조회할_수_있다() throws Exception {
        given(configurationItemService.search(
                eq(null),
                eq(null),
                eq(null),
                eq(null),
                eq(null),
                eq(null),
                eq(0),
                eq(10),
                eq(null),
                eq(null)
        )).willReturn(
                new PageImpl<>(
                        List.of(createResponse()),
                        PageRequest.of(0, 10),
                        1
                )
        );

        mockMvc.perform(get("/api/configuration-items")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content.length()").value(1))
                .andExpect(jsonPath("$.data.content[0].ciCode").value("CI-000001"))
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.totalPages").value(1));

        then(configurationItemService).should().search(
                null,
                null,
                null,
                null,
                null,
                null,
                0,
                10,
                null,
                null
        );
    }

    @Test
    @WithMockUser(roles = "USER")
    void search_검색조건을_서비스에_전달한다() throws Exception {
        given(configurationItemService.search(
                eq("WEB"),
                eq(1L),
                eq(CiStatus.ACTIVE),
                eq(CiEnvironment.PROD),
                eq(10L),
                eq("전산실"),
                eq(1),
                eq(20),
                eq("ciName"),
                eq("DESC")
        )).willReturn(new PageImpl<>(
                List.of(createResponse()),
                PageRequest.of(1, 20),
                1
        ));

        mockMvc.perform(get("/api/configuration-items")
                        .param("keyword", "WEB")
                        .param("ciTypeId", "1")
                        .param("status", "ACTIVE")
                        .param("environment", "PROD")
                        .param("managerId", "10")
                        .param("location", "전산실")
                        .param("page", "1")
                        .param("size", "20")
                        .param("sortBy", "ciName")
                        .param("direction", "DESC"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content[0].ciCode").value("CI-000001"));

        then(configurationItemService).should().search(
                "WEB",
                1L,
                CiStatus.ACTIVE,
                CiEnvironment.PROD,
                10L,
                "전산실",
                1,
                20,
                "ciName",
                "DESC"
        );
    }

    @Test
    @WithMockUser(roles = "PM")
    void search_PM은_USER_권한을_상속하여_조회할_수_있다() throws Exception {
        given(configurationItemService.search(
                any(), any(), any(), any(), any(), any(),
                any(), any(), any(), any()
        )).willReturn(new PageImpl<>(List.of()));

        mockMvc.perform(get("/api/configuration-items"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(configurationItemService).should().search(
                null, null, null, null, null, null,
                null, null, null, null
        );
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void getById_ADMIN은_CI를_조회할_수_있다() throws Exception {
        given(configurationItemService.getById(1L))
                .willReturn(createResponse());

        mockMvc.perform(get("/api/configuration-items/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.ciCode").value("CI-000001"))
                .andExpect(jsonPath("$.data.ciTypeName").value("서버"));
    }

    @Test
    @WithMockUser(roles = "PM")
    void update_PM은_CI를_수정할_수_있다() throws Exception {
        given(configurationItemService.update(eq(1L), any(UpdateConfigurationItemRequest.class)))
                .willReturn(createResponse());

        String request = """
                {
                    "ciName": "금융결제원 업무 서버 수정",
                    "ciTypeId": 1,
                    "environment": "PROD",
                    "location": "제1전산실",
                    "description": "운영 서버 정보 수정",
                    "version": 0
                }
                """;

        mockMvc.perform(put("/api/configuration-items/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(configurationItemService).should()
                .update(eq(1L), any(UpdateConfigurationItemRequest.class));
    }

    @Test
    @WithMockUser(roles = "PM")
    void changeStatus_PM은_CI_상태를_변경할_수_있다() throws Exception {
        given(configurationItemService.changeStatus(
                eq(1L), any(ChangeConfigurationItemStatusRequest.class)))
                .willReturn(createResponse());

        String request = """
                {
                    "status": "ACTIVE",
                    "version": 0
                }
                """;

        mockMvc.perform(patch("/api/configuration-items/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(configurationItemService).should()
                .changeStatus(eq(1L), any(ChangeConfigurationItemStatusRequest.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void create_USER는_CI를_생성할_수_없다() throws Exception {
        String request = """
                {
                    "ciName": "업무 서버",
                    "ciTypeId": 1
                }
                """;

        mockMvc.perform(post("/api/configuration-items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        then(configurationItemService).should(never())
                .create(any(CreateConfigurationItemRequest.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void update_USER는_CI를_수정할_수_없다() throws Exception {
        String request = """
                {
                    "ciName": "수정 서버",
                    "ciTypeId": 1,
                    "version": 0
                }
                """;

        mockMvc.perform(put("/api/configuration-items/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isForbidden());

        then(configurationItemService).should(never())
                .update(eq(1L), any(UpdateConfigurationItemRequest.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void changeStatus_USER는_CI_상태를_변경할_수_없다() throws Exception {
        String request = """
                {
                    "status": "ACTIVE",
                    "version": 0
                }
                """;

        mockMvc.perform(patch("/api/configuration-items/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isForbidden());

        then(configurationItemService).should(never())
                .changeStatus(eq(1L), any(ChangeConfigurationItemStatusRequest.class));
    }

    @Test
    void search_인증되지_않은_사용자는_조회할_수_없다() throws Exception {
        mockMvc.perform(get("/api/configuration-items"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(configurationItemService).should(never())
                .search(any(), any(), any(), any(), any(), any(),
                        any(), any(), any(), any());
    }

    @Test
    @WithMockUser(roles = "PM")
    void create_ciName이_누락되면_400을_반환한다() throws Exception {
        String request = """
                {
                    "ciTypeId": 1
                }
                """;

        mockMvc.perform(post("/api/configuration-items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(configurationItemService).should(never())
                .create(any(CreateConfigurationItemRequest.class));
    }

    @Test
    @WithMockUser(roles = "PM")
    void create_ciTypeId가_누락되면_400을_반환한다() throws Exception {
        String request = """
                {
                    "ciName": "업무 서버"
                }
                """;

        mockMvc.perform(post("/api/configuration-items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(configurationItemService).should(never())
                .create(any(CreateConfigurationItemRequest.class));
    }

    @Test
    @WithMockUser(roles = "PM")
    void changeStatus_status가_누락되면_400을_반환한다() throws Exception {
        mockMvc.perform(patch("/api/configuration-items/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        then(configurationItemService).should(never())
                .changeStatus(eq(1L), any(ChangeConfigurationItemStatusRequest.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void getChangeHistories_USER는_CI_변경_이력을_조회할_수_있다() throws Exception {
        CiChangeHistoryResponse history = new CiChangeHistoryResponse(
                100L,
                CiChangeEventType.CREATED,
                10L,
                "관리자",
                OffsetDateTime.parse("2026-12-06T10:00:00Z"),
                "CI 생성",
                List.of(
                        new CiChangeDetailResponse(
                                "ci_code",
                                NullNode.getInstance(),
                                TextNode.valueOf("CI-000001")
                        )
                )
        );

        given(ciChangeHistoryQueryService.getChangeHistories(
                1L, 0, 20, "changedAt", "DESC"
        )).willReturn(
                new PageImpl<>(
                        List.of(history),
                        PageRequest.of(0, 20),
                        1
                )
        );

        mockMvc.perform(get("/api/configuration-items/1/change-histories")
                        .param("page", "0")
                        .param("size", "20")
                        .param("sortBy", "changedAt")
                        .param("direction", "DESC"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content[0].id").value(100))
                .andExpect(jsonPath("$.data.content[0].eventType").value("CREATED"))
                .andExpect(jsonPath("$.data.content[0].changedById").value(10))
                .andExpect(jsonPath("$.data.content[0].changedByName").value("관리자"))
                .andExpect(jsonPath("$.data.content[0].changeSummary").value("CI 생성"))
                .andExpect(jsonPath("$.data.content[0].details[0].attributeKey").value("ci_code"))
                .andExpect(jsonPath("$.data.content[0].details[0].afterData").value("CI-000001"));

        then(ciChangeHistoryQueryService).should()
                .getChangeHistories(1L, 0, 20, "changedAt", "DESC");
    }

    @Test
    @WithMockUser(roles = "PM")
    void getChangeHistories_PM은_USER_권한을_상속하여_조회할_수_있다() throws Exception {
        given(ciChangeHistoryQueryService.getChangeHistories(
                1L, null, null, null, null
        )).willReturn(new PageImpl<>(List.of()));

        mockMvc.perform(get("/api/configuration-items/1/change-histories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        then(ciChangeHistoryQueryService).should()
                .getChangeHistories(1L, null, null, null, null);
    }

    @Test
    void getChangeHistories_인증되지_않은_사용자는_조회할_수_없다() throws Exception {
        mockMvc.perform(get("/api/configuration-items/1/change-histories"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        then(ciChangeHistoryQueryService).should(never())
                .getChangeHistories(eq(1L), any(), any(), any(), any());
    }

    private ConfigurationItemResponse createResponse() {
        return ConfigurationItemResponse.builder()
                .id(1L)
                .ciCode("CI-000001")
                .ciName("금융결제원 업무 서버")
                .ciTypeId(1L)
                .ciTypeCode("SERVER")
                .ciTypeName("서버")
                .status(CiStatus.PLANNED)
                .environment(CiEnvironment.PROD)
                .location("전산실")
                .description("업무 서비스 운영 서버")
                .version(0L)
                .build();
    }
}

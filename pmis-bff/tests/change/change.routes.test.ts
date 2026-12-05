
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { MemorySessionStore } from "../../src/auth/session/memory-session-store.js";
import type { BffSession } from "../../src/auth/session/session.types.js";
import { createTestApp } from "../helpers/create-test-app.js";

describe("Change routes", () => {
  let app: Awaited<ReturnType<typeof createTestApp>>;
  let sessionStore: MemorySessionStore;
  let fetchMock: ReturnType<typeof vi.fn>;

  const session: BffSession = {
    sessionId: "123e4567-e89b-42d3-a456-426614174000",
    accessToken: "test-access-token",
    refreshToken: "test-refresh-token",
    user: {
      userId: 1,
      username: "user",
      name: "테스트 사용자",
      role: "USER_ROLE",
    },
    expiresAt: Date.now() + 5 * 60 * 1000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const cookieHeader = `pmis_session=${session.sessionId}`;

  const changeResponse = {
    id: 1,
    projectId: 10,
    changeKey: "CHG-001",
    title: "서버 설치 일정 변경",
    description: "서버 설치 일정 변경이 필요합니다.",
    status: "REQUESTED",
    priority: "HIGH",
    changeType: "SCHEDULE",
    impactLevel: "HIGH",
    requesterId: 1,
    assigneeId: 2,
    identifiedDate: "2026-01-01",
    requestedDate: "2026-01-05",
    dueDate: "2026-01-20",
    approvedDate: null,
    implementedDate: null,
    verifiedDate: null,
    closedDate: null,
    impactAnalysis: "전체 설치 일정에 영향이 있습니다.",
    implementationPlan: "대체 일정으로 조정합니다.",
    verificationResult: null,
    approvalComment: null,
    sortOrder: 1,
    overdue: false,
  };

  const createPayload = {
    title: "서버 설치 일정 변경",
    description: "서버 설치 일정 변경이 필요합니다.",
    priority: "HIGH",
    changeType: "SCHEDULE",
    impactLevel: "HIGH",
    requesterId: 1,
    assigneeId: 2,
    identifiedDate: "2026-01-01",
    requestedDate: "2026-01-05",
    dueDate: "2026-01-20",
    impactAnalysis: "전체 설치 일정에 영향이 있습니다.",
    implementationPlan: "대체 일정으로 조정합니다.",
  };

  const updatePayload = {
    title: "서버 설치 일정 변경 검토",
    description: "변경된 설치 일정을 검토합니다.",
    priority: "CRITICAL",
    changeType: "SCHEDULE",
    impactLevel: "CRITICAL",
    requesterId: 2,
    assigneeId: 3,
    identifiedDate: "2026-01-01",
    requestedDate: "2026-01-07",
    dueDate: "2026-01-25",
    impactAnalysis: "전체 프로젝트 일정에 중대한 영향이 있습니다.",
    implementationPlan: "설치 인력을 추가 투입합니다.",
    sortOrder: 2,
  };

  const pageResponse = {
    totalElements: 1,
    totalPages: 1,
    size: 20,
    content: [changeResponse],
    number: 0,
    first: true,
    last: true,
    numberOfElements: 1,
    empty: false,
  };

  beforeEach(async () => {
    sessionStore = new MemorySessionStore();
    await sessionStore.set(session);

    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    app = await createTestApp({
      sessionStore,
      authService: {
        login: vi.fn(),
        completeSessionSelection: vi.fn(),
      },
    });
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllGlobals();
  });

  it("Change를 생성하고 Backend Bearer 토큰과 Body를 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: changeResponse,
        }),
        {
          status: 201,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/changes",
      headers: {
        cookie: cookieHeader,
      },
      payload: createPayload,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: changeResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/changes",
    );

    expect(options).toMatchObject({
      method: "POST",
      headers: {
        Authorization: "Bearer test-access-token",
      },
    });

    expect(JSON.parse(options.body)).toMatchObject(
      createPayload,
    );

    expect(JSON.parse(options.body)).not.toHaveProperty(
      "changeKey",
    );
    expect(JSON.parse(options.body)).not.toHaveProperty(
      "status",
    );
  });

  it("Change 상세 정보를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: changeResponse,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/changes/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      changeResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/changes/1");
    expect(options.method).toBe("GET");
  });

  it("프로젝트별 Change 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: pageResponse,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/projects/10/changes",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      pageResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/changes",
    );
    expect(options.method).toBe("GET");
  });

  it("Change 조건 검색과 Query Parameter를 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: pageResponse,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/changes?projectId=10&keyword=서버&status=REQUESTED&priority=HIGH&changeType=SCHEDULE&impactLevel=HIGH&requesterId=1&assigneeId=2&page=0&size=20&sortBy=sortOrder&direction=ASC",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      pageResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];
    const requestUrl = new URL(url);

    expect(requestUrl.pathname).toBe("/api/changes");
    expect(requestUrl.searchParams.get("projectId")).toBe("10");
    expect(requestUrl.searchParams.get("keyword")).toBe("서버");
    expect(requestUrl.searchParams.get("status")).toBe("REQUESTED");
    expect(requestUrl.searchParams.get("priority")).toBe("HIGH");
    expect(requestUrl.searchParams.get("changeType")).toBe("SCHEDULE");
    expect(requestUrl.searchParams.get("impactLevel")).toBe("HIGH");
    expect(requestUrl.searchParams.get("requesterId")).toBe("1");
    expect(requestUrl.searchParams.get("assigneeId")).toBe("2");
    expect(requestUrl.searchParams.get("page")).toBe("0");
    expect(requestUrl.searchParams.get("size")).toBe("20");
    expect(requestUrl.searchParams.get("sortBy")).toBe("sortOrder");
    expect(requestUrl.searchParams.get("direction")).toBe("ASC");
    expect(options.method).toBe("GET");
  });

  it("Change를 수정하고 수정 Body를 Backend에 전달한다", async () => {
    const updatedResponse = {
      ...changeResponse,
      ...updatePayload,
    };

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: updatedResponse,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "PUT",
      url: "/api/changes/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: updatePayload,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      updatedResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/changes/1");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toMatchObject(
      updatePayload,
    );

    expect(JSON.parse(options.body)).not.toHaveProperty(
      "projectId",
    );
    expect(JSON.parse(options.body)).not.toHaveProperty(
      "changeKey",
    );
    expect(JSON.parse(options.body)).not.toHaveProperty(
      "status",
    );
  });

  it("Change 상태를 JSON Body로 변경한다", async () => {
    const updatedResponse = {
      ...changeResponse,
      status: "ANALYZING",
    };

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: updatedResponse,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "PATCH",
      url: "/api/changes/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        status: "ANALYZING",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data.status).toBe("ANALYZING");

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/changes/1/status",
    );
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({
      status: "ANALYZING",
    });
  });

  it("Change 승인 요청을 JSON Body로 전달한다", async () => {
    const approvedResponse = {
      ...changeResponse,
      status: "APPROVED",
      approvedDate: "2026-01-10",
      approvalComment: "변경 요청을 승인합니다.",
    };

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: approvedResponse,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "PATCH",
      url: "/api/changes/1/approval",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        approved: true,
        approvalComment: "변경 요청을 승인합니다.",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject({
      status: "APPROVED",
      approvalComment: "변경 요청을 승인합니다.",
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/changes/1/approval",
    );
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({
      approved: true,
      approvalComment: "변경 요청을 승인합니다.",
    });
  });

  it("Change 반려 요청을 JSON Body로 전달한다", async () => {
    const rejectedResponse = {
      ...changeResponse,
      status: "REJECTED",
      approvalComment: "일정 영향 검토가 필요합니다.",
    };

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: rejectedResponse,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "PATCH",
      url: "/api/changes/1/approval",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        approved: false,
        approvalComment: "일정 영향 검토가 필요합니다.",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data.status).toBe("REJECTED");

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/changes/1/approval",
    );
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({
      approved: false,
      approvalComment: "일정 영향 검토가 필요합니다.",
    });
  });

  it("Change를 삭제하고 204 응답을 반환한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status: 204,
      }),
    );

    const response = await app.inject({
      method: "DELETE",
      url: "/api/changes/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(204);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/changes/1");
    expect(options.method).toBe("DELETE");
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/changes/1",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Change ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/changes/invalid",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Project ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/0/changes",
      headers: {
        cookie: cookieHeader,
      },
      payload: createPayload,
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("필수 Change 생성 필드가 누락되면 400을 반환한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/changes",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        description: "설명만 전달",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Change 상태값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/changes/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        status: "INVALID",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Change 중요도는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/changes",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createPayload,
        priority: "INVALID",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Change 유형은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/changes",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createPayload,
        changeType: "INVALID",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Change 영향 수준은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/changes",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createPayload,
        impactLevel: "INVALID",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("승인 요청에 approved가 누락되면 400을 반환한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/changes/1/approval",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        approvalComment: "승인 의견",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("수정 요청에 허용되지 않은 projectId가 포함되면 거부한다", async () => {
    const response = await app.inject({
      method: "PUT",
      url: "/api/changes/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...updatePayload,
        projectId: 20,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 검색 페이지 크기는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/changes?size=101",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Backend 오류의 상태 코드와 오류 코드를 유지한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          code: "CHANGE_001",
          message: "Change를 찾을 수 없습니다.",
          data: null,
        }),
        {
          status: 404,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/changes/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "CHANGE_001",
      message: "Change를 찾을 수 없습니다.",
    });
  });
});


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

describe("Risk routes", () => {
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

  const riskResponse = {
    id: 1,
    projectId: 10,
    riskKey: "RISK-001",
    title: "서버 설치 지연 위험",
    description: "서버 설치 일정이 지연될 가능성이 있습니다.",
    status: "OPEN",
    priority: "HIGH",
    probability: "MEDIUM",
    impact: "HIGH",
    riskScore: 6,
    assigneeId: 1,
    reporterId: 2,
    identifiedDate: "2026-01-01",
    dueDate: "2026-01-15",
    mitigatedDate: null,
    responsePlan: "대체 공급사 검토",
    sortOrder: 1,
    createdAt: "2026-01-01T09:00:00",
    updatedAt: "2026-01-01T09:00:00",
  };

  const createPayload = {
    title: "서버 설치 지연 위험",
    description: "서버 설치 일정이 지연될 가능성이 있습니다.",
    priority: "HIGH",
    probability: "MEDIUM",
    impact: "HIGH",
    assigneeId: 1,
    reporterId: 2,
    identifiedDate: "2026-01-01",
    dueDate: "2026-01-15",
    responsePlan: "대체 공급사 검토",
    sortOrder: 1,
  };

  const updatePayload = {
    title: "서버 설치 지연 대응",
    description: "서버 설치 일정을 재조정합니다.",
    priority: "CRITICAL",
    probability: "HIGH",
    impact: "CRITICAL",
    assigneeId: 2,
    identifiedDate: "2026-01-01",
    dueDate: "2026-01-20",
    responsePlan: "대체 공급사 투입 및 일정 조정",
    sortOrder: 2,
  };

  const pageResponse = {
    totalElements: 1,
    totalPages: 1,
    size: 20,
    content: [riskResponse],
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

  it("Risk를 생성하고 Backend Bearer 토큰과 Body를 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: riskResponse,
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
      url: "/api/projects/10/risks",
      headers: {
        cookie: cookieHeader,
      },
      payload: createPayload,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: riskResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/risks",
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
      "status",
    );
  });

  it("Risk 상세 정보를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: riskResponse,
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
      url: "/api/risks/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      riskResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/risks/1");
    expect(options.method).toBe("GET");
  });

  it("프로젝트별 Risk 목록을 조회한다", async () => {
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
      url: "/api/projects/10/risks",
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
      "/api/projects/10/risks",
    );
    expect(options.method).toBe("GET");
  });

  it("Risk 조건 검색과 Query Parameter를 전달한다", async () => {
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
      url: "/api/risks?projectId=10&keyword=서버&status=OPEN&priority=HIGH&probability=MEDIUM&impact=HIGH&assigneeId=1&page=0&size=20&sortBy=sortOrder&direction=ASC",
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

    expect(requestUrl.pathname).toBe("/api/risks");
    expect(requestUrl.searchParams.get("projectId")).toBe("10");
    expect(requestUrl.searchParams.get("keyword")).toBe("서버");
    expect(requestUrl.searchParams.get("status")).toBe("OPEN");
    expect(requestUrl.searchParams.get("priority")).toBe("HIGH");
    expect(requestUrl.searchParams.get("probability")).toBe("MEDIUM");
    expect(requestUrl.searchParams.get("impact")).toBe("HIGH");
    expect(requestUrl.searchParams.get("assigneeId")).toBe("1");
    expect(requestUrl.searchParams.get("page")).toBe("0");
    expect(requestUrl.searchParams.get("size")).toBe("20");
    expect(requestUrl.searchParams.get("sortBy")).toBe("sortOrder");
    expect(requestUrl.searchParams.get("direction")).toBe("ASC");
    expect(options.method).toBe("GET");
  });

  it("Risk를 수정하고 수정 Body를 Backend에 전달한다", async () => {
    const updatedResponse = {
      ...riskResponse,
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
      url: "/api/risks/1",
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

    expect(new URL(url).pathname).toBe("/api/risks/1");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toMatchObject(
      updatePayload,
    );

    expect(JSON.parse(options.body)).not.toHaveProperty(
      "reporterId",
    );
    expect(JSON.parse(options.body)).not.toHaveProperty(
      "status",
    );
  });

  it("Risk 상태를 JSON Body로 변경한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: {
            ...riskResponse,
            status: "MITIGATED",
            mitigatedDate: "2026-01-10",
          },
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
      url: "/api/risks/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        status: "MITIGATED",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data.status).toBe("MITIGATED");

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/risks/1/status",
    );
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({
      status: "MITIGATED",
    });
  });

  it("Risk를 삭제하고 204 응답을 반환한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status: 204,
      }),
    );

    const response = await app.inject({
      method: "DELETE",
      url: "/api/risks/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(204);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/risks/1");
    expect(options.method).toBe("DELETE");
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/risks/1",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Risk ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/risks/invalid",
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
      url: "/api/projects/0/risks",
      headers: {
        cookie: cookieHeader,
      },
      payload: createPayload,
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("필수 Risk 생성 필드가 누락되면 400을 반환한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/risks",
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

  it("잘못된 Risk 상태값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/risks/1/status",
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

  it("잘못된 Risk 중요도는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/risks",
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

  it("잘못된 Risk 발생 확률은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/risks",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createPayload,
        probability: "INVALID",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Risk 영향도는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/risks",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createPayload,
        impact: "INVALID",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("수정 요청에 허용되지 않은 reporterId가 포함되면 거부한다", async () => {
    const response = await app.inject({
      method: "PUT",
      url: "/api/risks/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...updatePayload,
        reporterId: 3,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 검색 페이지 크기는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/risks?size=101",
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
          code: "RISK_001",
          message: "Risk를 찾을 수 없습니다.",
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
      url: "/api/risks/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "RISK_001",
      message: "Risk를 찾을 수 없습니다.",
    });
  });
});

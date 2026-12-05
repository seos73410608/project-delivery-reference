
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

describe("Task routes", () => {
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

  const taskResponse = {
    id: 1,
    projectId: 10,
    wbsId: 100,
    scheduleId: 200,
    assigneeId: 1,
    assigneeName: "테스트 사용자",
    taskName: "요구사항 분석",
    description: "요구사항 분석 작업",
    status: "PLANNED",
    progressRate: 0,
    priority: "MEDIUM",
    startDate: "2026-01-01",
    endDate: "2026-01-31",
    sortOrder: 1,
    plannedManDays: 5.5,
    createdAt: "2026-01-01T09:00:00",
    updatedAt: "2026-01-01T09:00:00",
  };

  const createPayload = {
    wbsId: 100,
    scheduleId: 200,
    assigneeId: 1,
    taskName: "요구사항 분석",
    description: "요구사항 분석 작업",
    status: "PLANNED",
    progressRate: 0,
    priority: "MEDIUM",
    startDate: "2026-01-01",
    endDate: "2026-01-31",
    sortOrder: 1,
    plannedManDays: 5.5,
  };

  const updatePayload = {
    wbsId: 100,
    scheduleId: 200,
    assigneeId: 1,
    taskName: "요구사항 분석 수정",
    description: "수정된 작업 설명",
    priority: "HIGH",
    progressRate: 50,
    startDate: "2026-01-02",
    endDate: "2026-01-30",
    sortOrder: 2,
    plannedManDays: 6,
  };

  const pageResponse = {
    totalElements: 1,
    totalPages: 1,
    size: 20,
    content: [taskResponse],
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

  it("Task를 생성하고 Backend Bearer 토큰과 Body를 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: taskResponse,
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
      url: "/api/projects/10/tasks",
      headers: {
        cookie: cookieHeader,
      },
      payload: createPayload,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: taskResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/tasks",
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
  });

  it("Task 상세 정보를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: taskResponse,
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
      url: "/api/tasks/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      taskResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/tasks/1");
    expect(options.method).toBe("GET");
  });

  it("Task 조건 검색과 Query Parameter를 전달한다", async () => {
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
      url: "/api/tasks?projectId=10&wbsId=100&scheduleId=200&assigneeId=1&keyword=요구사항&status=PLANNED&priority=MEDIUM&page=0&size=20",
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

    expect(requestUrl.pathname).toBe("/api/tasks");
    expect(requestUrl.searchParams.get("projectId")).toBe("10");
    expect(requestUrl.searchParams.get("wbsId")).toBe("100");
    expect(requestUrl.searchParams.get("scheduleId")).toBe("200");
    expect(requestUrl.searchParams.get("assigneeId")).toBe("1");
    expect(requestUrl.searchParams.get("keyword")).toBe("요구사항");
    expect(requestUrl.searchParams.get("status")).toBe("PLANNED");
    expect(requestUrl.searchParams.get("priority")).toBe("MEDIUM");
    expect(requestUrl.searchParams.get("page")).toBe("0");
    expect(requestUrl.searchParams.get("size")).toBe("20");
    expect(options.method).toBe("GET");
  });

  it("기간별 Task 검색과 검색 기간을 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [taskResponse],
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
      url: "/api/tasks/period?searchStart=2026-01-01&searchEnd=2026-01-31&projectId=10&status=PLANNED",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      taskResponse,
    ]);

    const [url, options] = fetchMock.mock.calls[0];
    const requestUrl = new URL(url);

    expect(requestUrl.pathname).toBe("/api/tasks/period");
    expect(requestUrl.searchParams.get("searchStart")).toBe(
      "2026-01-01",
    );
    expect(requestUrl.searchParams.get("searchEnd")).toBe(
      "2026-01-31",
    );
    expect(requestUrl.searchParams.get("projectId")).toBe("10");
    expect(requestUrl.searchParams.get("status")).toBe("PLANNED");
    expect(options.method).toBe("GET");
  });

  it("프로젝트별 Task 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [taskResponse],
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
      url: "/api/projects/10/tasks",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      taskResponse,
    ]);

    const [url] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/tasks",
    );
  });

  it("WBS별 Task 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [taskResponse],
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
      url: "/api/wbs/100/tasks",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      taskResponse,
    ]);

    const [url] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/wbs/100/tasks",
    );
  });

  it("Schedule별 Task 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [taskResponse],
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
      url: "/api/schedules/200/tasks",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      taskResponse,
    ]);

    const [url] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/schedules/200/tasks",
    );
  });

  it("담당자별 Task 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [taskResponse],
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
      url: "/api/users/1/tasks",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      taskResponse,
    ]);

    const [url] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/users/1/tasks",
    );
  });

  it("Task를 수정하고 수정 Body를 Backend에 전달한다", async () => {
    const updatedResponse = {
      ...taskResponse,
      taskName: "요구사항 분석 수정",
      description: "수정된 작업 설명",
      priority: "HIGH",
      progressRate: 50,
      sortOrder: 2,
      plannedManDays: 6,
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
      url: "/api/tasks/1",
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

    expect(new URL(url).pathname).toBe("/api/tasks/1");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toMatchObject(
      updatePayload,
    );
  });

  it("Task 상태를 JSON Body로 변경한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: {
            ...taskResponse,
            status: "IN_PROGRESS",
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
      url: "/api/tasks/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        status: "IN_PROGRESS",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data.status).toBe("IN_PROGRESS");

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/tasks/1/status",
    );
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({
      status: "IN_PROGRESS",
    });
  });

  it("Task를 삭제하고 204 응답을 반환한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status: 204,
      }),
    );

    const response = await app.inject({
      method: "DELETE",
      url: "/api/tasks/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(204);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/tasks/1");
    expect(options.method).toBe("DELETE");
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/tasks/1",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Task ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/tasks/invalid",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("필수 Task 생성 필드가 누락되면 400을 반환한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/tasks",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        description: "작업 설명만 전달",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Task 상태값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/tasks/1/status",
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

  it("기간 검색 필수 날짜가 누락되면 400을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/tasks/period?searchStart=2026-01-01",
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
          code: "TASK_001",
          message: "Task를 찾을 수 없습니다.",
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
      url: "/api/tasks/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "TASK_001",
      message: "Task를 찾을 수 없습니다.",
    });
  });
});

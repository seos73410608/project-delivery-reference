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

describe("WBS routes", () => {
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

  const wbsResponse = {
    id: 1,
    projectId: 10,
    parentId: null,
    wbsCode: "1",
    wbsName: "PMIS 구축",
    level: 1,
    sortOrder: 1,
    status: "PLANNED",
    description: "프로젝트 최상위 WBS",
    progressRate: 0,
    totalPlannedManDays: 0,
    weightedCompletedManDays: 0,
    missingEffortTaskCount: 0,
    createdAt: "2026-01-01T09:00:00",
    updatedAt: "2026-01-01T09:00:00",
  };

  const wbsTreeResponse = {
    ...wbsResponse,
    children: [],
  };

  const createPayload = {
    parentId: null,
    wbsCode: "1",
    wbsName: "PMIS 구축",
    description: "프로젝트 최상위 WBS",
    status: "PLANNED",
    sortOrder: 1,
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

  it("WBS를 생성하고 Backend Bearer 토큰을 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: wbsResponse,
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
      url: "/api/projects/10/wbs",
      headers: {
        cookie: cookieHeader,
      },
      payload: createPayload,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: wbsResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/wbs",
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

  it("WBS 상세 정보를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: wbsResponse,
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
      url: "/api/wbs/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      wbsResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/wbs/1");
    expect(options.method).toBe("GET");
  });

  it("WBS 목록을 검색하고 Query Parameter를 전달한다", async () => {
    const pageResponse = {
      totalElements: 1,
      totalPages: 1,
      size: 20,
      content: [wbsResponse],
      number: 0,
      first: true,
      last: true,
      numberOfElements: 1,
      empty: false,
    };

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
      url: "/api/wbs?projectId=10&keyword=PMIS&status=PLANNED&page=0&size=20",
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

    expect(requestUrl.pathname).toBe("/api/wbs");
    expect(requestUrl.searchParams.get("projectId")).toBe("10");
    expect(requestUrl.searchParams.get("keyword")).toBe("PMIS");
    expect(requestUrl.searchParams.get("status")).toBe("PLANNED");
    expect(requestUrl.searchParams.get("page")).toBe("0");
    expect(requestUrl.searchParams.get("size")).toBe("20");
    expect(options.method).toBe("GET");
  });

  it("프로젝트별 WBS 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [wbsResponse],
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
      url: "/api/projects/10/wbs",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      wbsResponse,
    ]);

    const [url] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/wbs",
    );
  });

  it("프로젝트의 최상위 WBS를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [wbsResponse],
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
      url: "/api/projects/10/wbs/root",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      wbsResponse,
    ]);

    const [url] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/wbs/root",
    );
  });

  it("하위 WBS 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [],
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
      url: "/api/wbs/1/children",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toEqual([]);

    const [url] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/wbs/1/children",
    );
  });

  it("프로젝트 WBS 트리를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [wbsTreeResponse],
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
      url: "/api/projects/10/wbs/tree",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      wbsTreeResponse,
    ]);

    const [url] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/wbs/tree",
    );
  });

  it("WBS를 수정한다", async () => {
    const updatedResponse = {
      ...wbsResponse,
      wbsName: "PMIS 구축 수정",
      description: "수정된 설명",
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
      url: "/api/wbs/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createPayload,
        wbsName: "PMIS 구축 수정",
        description: "수정된 설명",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      updatedResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/wbs/1");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toMatchObject({
      wbsName: "PMIS 구축 수정",
      description: "수정된 설명",
    });
  });

  it("WBS 상태를 변경한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: {
            ...wbsResponse,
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
      url: "/api/wbs/1/status?status=IN_PROGRESS",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data.status).toBe(
      "IN_PROGRESS",
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/wbs/1/status",
    );
    expect(new URL(url).searchParams.get("status")).toBe(
      "IN_PROGRESS",
    );
    expect(options.method).toBe("PATCH");
  });

  it("WBS 정렬 순서를 변경한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: {
            ...wbsResponse,
            sortOrder: 2,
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
      url: "/api/wbs/1/sort-order?sortOrder=2",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data.sortOrder).toBe(2);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/wbs/1/sort-order",
    );
    expect(new URL(url).searchParams.get("sortOrder")).toBe(
      "2",
    );
    expect(options.method).toBe("PATCH");
  });

  it("WBS를 삭제하고 204 응답을 반환한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status: 204,
      }),
    );

    const response = await app.inject({
      method: "DELETE",
      url: "/api/wbs/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(204);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/wbs/1");
    expect(options.method).toBe("DELETE");
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/wbs/1",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 WBS ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/wbs/invalid",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("필수 WBS 생성 필드가 누락되면 400을 반환한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/projects/10/wbs",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        wbsName: "PMIS 구축",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 WBS 상태값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/wbs/1/status?status=INVALID",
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
          code: "WBS_001",
          message: "WBS를 찾을 수 없습니다.",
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
      url: "/api/wbs/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "WBS_001",
      message: "WBS를 찾을 수 없습니다.",
    });
  });
});
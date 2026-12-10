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

describe("CI routes", () => {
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

  const ciResponse = {
    id: 10,
    ciCode: "CI-000010",
    ciName: "운영 웹 서버",
    ciTypeId: 1,
    ciTypeCode: "SERVER",
    ciTypeName: "서버",
    status: "ACTIVE",
    version: 0,
    environment: "PRODUCTION",
    managerId: 1,
    managerName: "테스트 사용자",
    location: "서울 데이터센터",
    description: "운영 웹 서버",
    createdAt: "2026-12-01T09:00:00+09:00",
    updatedAt: "2026-12-06T09:00:00+09:00",
  };

  const createRequest = {
    ciName: "운영 웹 서버",
    ciTypeId: 1,
    environment: "PRODUCTION",
    managerId: 1,
    location: "서울 데이터센터",
    description: "운영 웹 서버",
  };

  const updateRequest = {
    ciName: "운영 웹 서버 수정",
    ciTypeId: 1,
    environment: "PRODUCTION",
    managerId: 1,
    location: "서울 데이터센터",
    description: "운영 웹 서버 수정",
    version: 0,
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

  function mockSuccessResponse(data: unknown) {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );
  }

  it("CI 전체 목록을 조회하고 Backend Bearer 토큰을 전달한다", async () => {
    mockSuccessResponse([ciResponse]);

    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: [ciResponse],
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/configuration-items",
    );

    expect(options).toMatchObject({
      method: "GET",
      headers: {
        Authorization: "Bearer test-access-token",
      },
    });
  });

  it("CI 상세 정보를 조회한다", async () => {
    mockSuccessResponse(ciResponse);

    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items/10",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: ciResponse,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/configuration-items/10",
    );

    expect(options.method).toBe("GET");
  });

  it("CI를 등록하고 Backend에 요청 본문을 전달한다", async () => {
    mockSuccessResponse(ciResponse);

    const response = await app.inject({
      method: "POST",
      url: "/api/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
      payload: createRequest,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: ciResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/configuration-items",
    );

    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(createRequest);
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
  });

  it("CI 정보를 수정하고 Backend에 요청 본문을 전달한다", async () => {
    mockSuccessResponse({
      ...ciResponse,
      ciName: "운영 웹 서버 수정",
      description: "운영 웹 서버 수정",
    });

    const response = await app.inject({
      method: "PUT",
      url: "/api/configuration-items/10",
      headers: {
        cookie: cookieHeader,
      },
      payload: updateRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: {
        id: 10,
        ciName: "운영 웹 서버 수정",
      },
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/configuration-items/10",
    );

    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toEqual(updateRequest);
  });

  it("CI 상태를 변경하고 Backend에 상태 요청을 전달한다", async () => {
    const statusRequest = {
      status: "MAINTENANCE",
      version: 0,
    };

    mockSuccessResponse({
      ...ciResponse,
      status: "MAINTENANCE",
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/configuration-items/10/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: statusRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: {
        id: 10,
        status: "MAINTENANCE",
      },
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/configuration-items/10/status",
    );

    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual(statusRequest);
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 CI ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items/invalid",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("CI 등록 시 필수 항목이 누락되면 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ciTypeId: 1,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 CI 상태값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/configuration-items/10/status",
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

  it("Backend 오류의 상태 코드와 오류 코드를 유지한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          code: "CI_001",
          message: "Configuration Item을 찾을 수 없습니다.",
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
      url: "/api/configuration-items/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "CI_001",
      message: "Configuration Item을 찾을 수 없습니다.",
    });
  });
});
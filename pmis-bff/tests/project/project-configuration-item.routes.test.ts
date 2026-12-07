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

describe("Project Configuration Item routes", () => {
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

  const configurationItem = {
    id: 10,
    ciCode: "CI-SERVER-001",
    ciName: "운영 서버",
    ciTypeId: 1,
    ciTypeCode: "SERVER",
    ciTypeName: "서버",
    status: "ACTIVE",
    environment: "PRODUCTION",
    managerId: 1,
    managerName: "홍길동",
    location: "서울",
    description: "운영 서버",
    createdAt: "2026-01-01T09:00:00",
    updatedAt: "2026-01-01T09:00:00",
  };

  const projectConfigurationItemResponse = {
    id: 100,
    configurationItem,
    createdAt: "2026-12-08T02:00:00",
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

  it("프로젝트에 연결된 CI 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [projectConfigurationItemResponse],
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
      url: "/api/projects/1/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: [projectConfigurationItemResponse],
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/1/configuration-items",
    );
    expect(options.method).toBe("GET");
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
  });

  it("CI를 프로젝트에 연결하고 Backend에 ciId를 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: projectConfigurationItemResponse,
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
      url: "/api/projects/1/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ciId: 10,
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: projectConfigurationItemResponse,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/1/configuration-items",
    );
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
    expect(JSON.parse(options.body)).toEqual({
      ciId: 10,
    });
  });

  it("프로젝트에서 CI 연결을 해제한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: null,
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
      method: "DELETE",
      url: "/api/projects/1/configuration-items/10",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/1/configuration-items/10",
    );
    expect(options.method).toBe("DELETE");
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/projects/1/configuration-items",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 프로젝트 ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/projects/invalid/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 CI ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "DELETE",
      url: "/api/projects/1/configuration-items/invalid",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ciId가 누락되거나 잘못된 값이면 400을 반환한다", async () => {
    const missingResponse = await app.inject({
      method: "POST",
      url: "/api/projects/1/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
      payload: {},
    });

    expect(missingResponse.statusCode).toBe(400);

    const invalidResponse = await app.inject({
      method: "POST",
      url: "/api/projects/1/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ciId: 0,
      },
    });

    expect(invalidResponse.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Backend 중복 연결 오류의 상태 코드와 오류 코드를 유지한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          code: "PROJECT_CI_001",
          message: "이미 프로젝트에 연결된 Configuration Item입니다.",
          data: null,
        }),
        {
          status: 409,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "POST",
      url: "/api/projects/1/configuration-items",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ciId: 10,
      },
    });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({
      success: false,
      code: "PROJECT_CI_001",
      message: "이미 프로젝트에 연결된 Configuration Item입니다.",
    });
  });
});
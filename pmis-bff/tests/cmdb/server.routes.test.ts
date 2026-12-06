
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

describe("Server routes", () => {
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

  const cookie = `pmis_session=${session.sessionId}`;

  const serverResponse = {
    id: 100,
    ciCode: "CI-SERVER-001",
    ciName: "테스트 서버",
    ciTypeId: 1,
    ciTypeCode: "SERVER",
    ciTypeName: "서버",
    status: "ACTIVE",
    environment: "PROD",
    managerId: 10,
    managerName: "담당자",
    location: "서울 데이터센터",
    description: "테스트 서버 설명",
    serverDetail: {
      hostname: "test-server-01",
      managementIp: "192.168.0.10",
      serverCategory: "PHYSICAL",
      osName: "Linux",
      osVersion: "9.0",
      cpuCores: 8,
      memorySizeMb: 16384,
      virtualizationPlatform: null,
    },
    createdAt: "2026-12-01T00:00:00",
    updatedAt: "2026-12-01T00:00:00",
  };

  const createServerRequest = {
    ciName: "테스트 서버",
    ciTypeId: 1,
    hostname: "test-server-01",
    serverCategory: "PHYSICAL",
    environment: "PROD",
    managerId: 10,
    location: "서울 데이터센터",
    description: "테스트 서버 설명",
    managementIp: "192.168.0.10",
    osName: "Linux",
    osVersion: "9.0",
    cpuCores: 8,
    memorySizeMb: 16384,
  };

  const updateServerRequest = {
    hostname: "test-server-02",
    serverCategory: "VIRTUAL",
    managementIp: "192.168.0.20",
    osName: "Ubuntu",
    osVersion: "24.04",
    cpuCores: 16,
    memorySizeMb: 32768,
    virtualizationPlatform: "VMware",
  };

  function mockSuccessResponse(data: unknown) {
    fetchMock.mockResolvedValueOnce(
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

  describe("POST /api/servers", () => {
    it("서버를 등록하고 201을 반환한다", async () => {
      mockSuccessResponse(serverResponse);

      const response = await app.inject({
        method: "POST",
        url: "/api/servers",
        headers: {
          cookie,
        },
        payload: createServerRequest,
      });

      expect(response.statusCode).toBe(201);

      expect(response.json()).toEqual({
        success: true,
        code: "SUCCESS",
        data: serverResponse,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);

      const [url, options] = fetchMock.mock.calls[0];

      expect(String(url)).toContain("/api/servers");
      expect(options.method).toBe("POST");
      expect(options.headers.Authorization).toBe(
        "Bearer test-access-token",
      );
      expect(JSON.parse(options.body)).toEqual(
        createServerRequest,
      );
    });

    it("인증 쿠키가 없으면 401을 반환한다", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/servers",
        payload: createServerRequest,
      });

      expect(response.statusCode).toBe(401);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("필수 ciName이 없으면 400을 반환한다", async () => {
      const { ciName: _ciName, ...invalidRequest } =
        createServerRequest;

      const response = await app.inject({
        method: "POST",
        url: "/api/servers",
        headers: {
          cookie,
        },
        payload: invalidRequest,
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("잘못된 서버 유형이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/servers",
        headers: {
          cookie,
        },
        payload: {
          ...createServerRequest,
          serverCategory: "CLOUD",
        },
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("잘못된 환경 값이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/servers",
        headers: {
          cookie,
        },
        payload: {
          ...createServerRequest,
          environment: "PRODUCTION",
        },
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("CPU 코어 수가 0이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/servers",
        headers: {
          cookie,
        },
        payload: {
          ...createServerRequest,
          cpuCores: 0,
        },
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("메모리 크기가 0이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/servers",
        headers: {
          cookie,
        },
        payload: {
          ...createServerRequest,
          memorySizeMb: 0,
        },
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/configuration-items/:ciId/server-detail", () => {
    it("서버 상세 정보를 조회한다", async () => {
      mockSuccessResponse(serverResponse);

      const response = await app.inject({
        method: "GET",
        url: "/api/configuration-items/100/server-detail",
        headers: {
          cookie,
        },
      });

      expect(response.statusCode).toBe(200);

      expect(response.json()).toEqual({
        success: true,
        code: "SUCCESS",
        data: serverResponse,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);

      const [url, options] = fetchMock.mock.calls[0];

      expect(String(url)).toContain(
        "/api/configuration-items/100/server-detail",
      );
      expect(options.method).toBe("GET");
      expect(options.headers.Authorization).toBe(
        "Bearer test-access-token",
      );
    });

    it("잘못된 CI ID이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/api/configuration-items/0/server-detail",
        headers: {
          cookie,
        },
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("PUT /api/configuration-items/:ciId/server-detail", () => {
    it("서버 상세 정보를 수정한다", async () => {
      const updatedResponse = {
        ...serverResponse,
        serverDetail: {
          ...serverResponse.serverDetail,
          ...updateServerRequest,
        },
      };

      mockSuccessResponse(updatedResponse);

      const response = await app.inject({
        method: "PUT",
        url: "/api/configuration-items/100/server-detail",
        headers: {
          cookie,
        },
        payload: updateServerRequest,
      });

      expect(response.statusCode).toBe(200);

      expect(response.json()).toEqual({
        success: true,
        code: "SUCCESS",
        data: updatedResponse,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);

      const [url, options] = fetchMock.mock.calls[0];

      expect(String(url)).toContain(
        "/api/configuration-items/100/server-detail",
      );
      expect(options.method).toBe("PUT");
      expect(options.headers.Authorization).toBe(
        "Bearer test-access-token",
      );
      expect(JSON.parse(options.body)).toEqual(
        updateServerRequest,
      );
    });

    it("필수 hostname이 없으면 400을 반환한다", async () => {
      const { hostname: _hostname, ...invalidRequest } =
        updateServerRequest;

      const response = await app.inject({
        method: "PUT",
        url: "/api/configuration-items/100/server-detail",
        headers: {
          cookie,
        },
        payload: invalidRequest,
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("잘못된 CI ID이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "PUT",
        url: "/api/configuration-items/0/server-detail",
        headers: {
          cookie,
        },
        payload: updateServerRequest,
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("Backend error handling", () => {
    it("백엔드 오류의 상태 코드와 오류 코드를 전달한다", async () => {
      fetchMock.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: false,
            code: "SERVER_NOT_FOUND",
            message: "서버를 찾을 수 없습니다.",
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
        url: "/api/configuration-items/100/server-detail",
        headers: {
          cookie,
        },
      });

      expect(response.statusCode).toBe(404);

      expect(response.json()).toMatchObject({
        success: false,
        code: "SERVER_NOT_FOUND",
      });
    });
  });
});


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

describe("Network routes", () => {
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

  const networkResponse = {
    configurationItem: {
      id: 100,
      ciCode: "CI-NETWORK-001",
      ciName: "테스트 스위치",
      ciTypeId: 10,
      ciTypeCode: "SWITCH",
      ciTypeName: "스위치",
      status: "ACTIVE",
      version: 1,
      environment: "PROD",
      managerId: 10,
      managerName: "담당자",
      location: "서울 데이터센터",
      description: "테스트 네트워크 장비",
      createdAt: "2026-12-01T00:00:00",
      updatedAt: "2026-12-01T00:00:00",
    },
    networkDetail: {
      hostname: "test-switch-01",
      manufacturer: "Cisco",
      modelName: "Catalyst",
      managementIp: "192.168.0.10",
      serialNumber: "SN-001",
      firmwareVersion: "17.9",
      installationLocation: "1층 네트워크실",
    },
    switchDetail: {
      switchLayer: "L3",
      portCount: 48,
      poeSupported: true,
      vlanSupported: true,
      stackingSupported: false,
    },
    routerDetail: null,
    firewallDetail: null,
  };

  const createNetworkRequest = {
    ciName: "테스트 스위치",
    ciTypeId: 10,
    environment: "PROD",
    managerId: 10,
    location: "서울 데이터센터",
    description: "테스트 네트워크 장비",
    hostname: "test-switch-01",
    manufacturer: "Cisco",
    modelName: "Catalyst",
    managementIp: "192.168.0.10",
    serialNumber: "SN-001",
    firmwareVersion: "17.9",
    installationLocation: "1층 네트워크실",
    switchLayer: "L3",
    portCount: 48,
    poeSupported: true,
    vlanSupported: true,
    stackingSupported: false,
  };

  const updateNetworkRequest = {
    hostname: "test-switch-02",
    manufacturer: "Cisco",
    modelName: "Catalyst Updated",
    managementIp: "192.168.0.20",
    serialNumber: "SN-002",
    firmwareVersion: "17.10",
    installationLocation: "2층 네트워크실",
    switchLayer: "L2",
    portCount: 24,
    poeSupported: false,
    vlanSupported: true,
    stackingSupported: true,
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

  describe("POST /api/networks", () => {
    it("네트워크 장비를 등록하고 201을 반환한다", async () => {
      mockSuccessResponse(networkResponse);

      const response = await app.inject({
        method: "POST",
        url: "/api/networks",
        headers: { cookie },
        payload: createNetworkRequest,
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toEqual({
        success: true,
        code: "SUCCESS",
        data: networkResponse,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);

      const [url, options] = fetchMock.mock.calls[0];

      expect(String(url)).toContain("/api/networks");
      expect(options.method).toBe("POST");
      expect(options.headers.Authorization).toBe(
        "Bearer test-access-token",
      );
      expect(JSON.parse(options.body)).toEqual(
        createNetworkRequest,
      );
    });

    it("인증 쿠키가 없으면 401을 반환한다", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/networks",
        payload: createNetworkRequest,
      });

      expect(response.statusCode).toBe(401);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("필수 ciName이 없으면 400을 반환한다", async () => {
      const { ciName: _ciName, ...invalidRequest } =
        createNetworkRequest;

      const response = await app.inject({
        method: "POST",
        url: "/api/networks",
        headers: { cookie },
        payload: invalidRequest,
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("필수 hostname이 없으면 400을 반환한다", async () => {
      const { hostname: _hostname, ...invalidRequest } =
        createNetworkRequest;

      const response = await app.inject({
        method: "POST",
        url: "/api/networks",
        headers: { cookie },
        payload: invalidRequest,
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("포트 수가 0이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/networks",
        headers: { cookie },
        payload: {
          ...createNetworkRequest,
          portCount: 0,
        },
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("잘못된 환경 값이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/networks",
        headers: { cookie },
        payload: {
          ...createNetworkRequest,
          environment: "PRODUCTION",
        },
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/configuration-items/:ciId/network-detail", () => {
    it("네트워크 상세 정보를 조회한다", async () => {
      mockSuccessResponse(networkResponse);

      const response = await app.inject({
        method: "GET",
        url: "/api/configuration-items/100/network-detail",
        headers: { cookie },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({
        success: true,
        code: "SUCCESS",
        data: networkResponse,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);

      const [url, options] = fetchMock.mock.calls[0];

      expect(String(url)).toContain(
        "/api/configuration-items/100/network-detail",
      );
      expect(options.method).toBe("GET");
      expect(options.headers.Authorization).toBe(
        "Bearer test-access-token",
      );
    });

    it("인증 쿠키가 없으면 401을 반환한다", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/api/configuration-items/100/network-detail",
      });

      expect(response.statusCode).toBe(401);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("잘못된 CI ID이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/api/configuration-items/0/network-detail",
        headers: { cookie },
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("PUT /api/configuration-items/:ciId/network-detail", () => {
    it("네트워크 상세 정보를 수정한다", async () => {
      const updatedResponse = {
        ...networkResponse,
        networkDetail: {
          ...networkResponse.networkDetail,
          hostname: updateNetworkRequest.hostname,
          manufacturer: updateNetworkRequest.manufacturer,
          modelName: updateNetworkRequest.modelName,
          managementIp: updateNetworkRequest.managementIp,
          serialNumber: updateNetworkRequest.serialNumber,
          firmwareVersion: updateNetworkRequest.firmwareVersion,
          installationLocation:
            updateNetworkRequest.installationLocation,
        },
        switchDetail: {
          ...networkResponse.switchDetail!,
          ...{
            switchLayer: updateNetworkRequest.switchLayer,
            portCount: updateNetworkRequest.portCount,
            poeSupported: updateNetworkRequest.poeSupported,
            vlanSupported: updateNetworkRequest.vlanSupported,
            stackingSupported:
              updateNetworkRequest.stackingSupported,
          },
        },
      };

      mockSuccessResponse(updatedResponse);

      const response = await app.inject({
        method: "PUT",
        url: "/api/configuration-items/100/network-detail",
        headers: { cookie },
        payload: updateNetworkRequest,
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
        "/api/configuration-items/100/network-detail",
      );
      expect(options.method).toBe("PUT");
      expect(options.headers.Authorization).toBe(
        "Bearer test-access-token",
      );
      expect(JSON.parse(options.body)).toEqual(
        updateNetworkRequest,
      );
    });

    it("인증 쿠키가 없으면 401을 반환한다", async () => {
      const response = await app.inject({
        method: "PUT",
        url: "/api/configuration-items/100/network-detail",
        payload: updateNetworkRequest,
      });

      expect(response.statusCode).toBe(401);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("필수 hostname이 없으면 400을 반환한다", async () => {
      const { hostname: _hostname, ...invalidRequest } =
        updateNetworkRequest;

      const response = await app.inject({
        method: "PUT",
        url: "/api/configuration-items/100/network-detail",
        headers: { cookie },
        payload: invalidRequest,
      });

      expect(response.statusCode).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("잘못된 CI ID이면 400을 반환한다", async () => {
      const response = await app.inject({
        method: "PUT",
        url: "/api/configuration-items/0/network-detail",
        headers: { cookie },
        payload: updateNetworkRequest,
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
            code: "NETWORK_CI_NOT_FOUND",
            message: "네트워크 CI를 찾을 수 없습니다.",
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
        url: "/api/configuration-items/100/network-detail",
        headers: { cookie },
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toMatchObject({
        success: false,
        code: "NETWORK_CI_NOT_FOUND",
      });
    });
  });
});

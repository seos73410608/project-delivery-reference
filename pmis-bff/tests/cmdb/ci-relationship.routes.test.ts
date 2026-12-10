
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

describe("CI Relationship routes", () => {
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

  const relationshipResponse = {
    id: 100,
    sourceCiId: 10,
    sourceCiCode: "CI-000010",
    sourceCiName: "운영 웹 서버",
    targetCiId: 20,
    targetCiCode: "CI-000020",
    targetCiName: "운영 DB 서버",
    relationshipTypeId: 1,
    relationshipTypeCode: "CONNECTS_TO",
    relationshipTypeName: "연결",
    description: "웹 서버와 DB 서버 연결",
    status: "ACTIVE",
    effectiveFrom: "2026-12-01T09:00:00",
    effectiveTo: null,
    deactivatedAt: null,
    deactivatedBy: null,
    deactivationReason: null,
  };

  const relationshipTypeResponse = {
    id: 1,
    code: "CONNECTS_TO",
    name: "연결",
    description: "시스템 간 연결 관계",
    enabled: true,
    sortOrder: 1,
  };

  const createRequest = {
    targetCiId: 20,
    relationshipTypeId: 1,
    description: "웹 서버와 DB 서버 연결",
  };

  const createRelationshipTypeRequest = {
    code: "HOSTS",
    name: "호스팅",
    description: "호스트와 서비스 관계",
    sortOrder: 2,
  };

  const updateRelationshipTypeRequest = {
    name: "호스팅 관계",
    description: "호스트와 서비스 간 관계",
    sortOrder: 3,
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

  it("CI 관계를 등록하고 Backend에 요청 본문과 Bearer 토큰을 전달한다", async () => {
    mockSuccessResponse(relationshipResponse);

    const response = await app.inject({
      method: "POST",
      url: "/api/configuration-items/10/relationships",
      headers: {
        cookie: cookieHeader,
      },
      payload: createRequest,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: relationshipResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/configuration-items/10/relationships",
    );
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(createRequest);
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
  });

  it("CI 관계 목록을 조회하고 조회 조건을 Backend에 전달한다", async () => {
    mockSuccessResponse([relationshipResponse]);

    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items/10/relationships?direction=INCOMING&status=ACTIVE&relationshipTypeId=1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: [relationshipResponse],
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];
    const backendUrl = new URL(url);

    expect(backendUrl.pathname).toBe(
      "/api/configuration-items/10/relationships",
    );
    expect(backendUrl.searchParams.get("direction")).toBe("INCOMING");
    expect(backendUrl.searchParams.get("status")).toBe("ACTIVE");
    expect(backendUrl.searchParams.get("relationshipTypeId")).toBe("1");
    expect(options.method).toBe("GET");
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
  });

  it("조회 조건 없이 CI 관계 목록을 조회한다", async () => {
    mockSuccessResponse([relationshipResponse]);

    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items/10/relationships",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);

    const [url] = fetchMock.mock.calls[0];
    const backendUrl = new URL(url);

    expect(backendUrl.pathname).toBe(
      "/api/configuration-items/10/relationships",
    );
    expect(backendUrl.search).toBe("");
  });

  it("CI 관계 상세 정보를 조회한다", async () => {
    mockSuccessResponse(relationshipResponse);

    const response = await app.inject({
      method: "GET",
      url: "/api/ci-relationships/100",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: relationshipResponse,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/ci-relationships/100",
    );
    expect(options.method).toBe("GET");
  });

  it("CI 관계 설명을 수정하고 Backend에 요청 본문을 전달한다", async () => {
    const updateRequest = {
      description: "웹 서버와 DB 서버 간 연결",
    };

    mockSuccessResponse({
      ...relationshipResponse,
      description: updateRequest.description,
    });

    const response = await app.inject({
      method: "PUT",
      url: "/api/ci-relationships/100",
      headers: {
        cookie: cookieHeader,
      },
      payload: updateRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: {
        id: 100,
        description: updateRequest.description,
      },
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/ci-relationships/100",
    );
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toEqual(updateRequest);
  });

  it("빈 요청 본문으로 CI 관계 설명을 수정할 수 있다", async () => {
    mockSuccessResponse(relationshipResponse);

    const response = await app.inject({
      method: "PUT",
      url: "/api/ci-relationships/100",
      headers: {
        cookie: cookieHeader,
      },
      payload: {},
    });

    expect(response.statusCode).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();

    const [, options] = fetchMock.mock.calls[0];

    expect(JSON.parse(options.body)).toEqual({});
  });

  it("CI 관계를 비활성화하고 사유를 Backend에 전달한다", async () => {
    const deactivateRequest = {
      reason: "대상 서버 운영 종료",
    };

    mockSuccessResponse({
      ...relationshipResponse,
      status: "INACTIVE",
      effectiveTo: "2026-12-07T09:00:00",
      deactivatedAt: "2026-12-07T09:00:00",
      deactivatedBy: 1,
      deactivationReason: deactivateRequest.reason,
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/ci-relationships/100/deactivate",
      headers: {
        cookie: cookieHeader,
      },
      payload: deactivateRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: {
        id: 100,
        status: "INACTIVE",
        deactivationReason: deactivateRequest.reason,
      },
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/ci-relationships/100/deactivate",
    );
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual(deactivateRequest);
  });

  it("활성 CI 관계 유형을 조회한다", async () => {
    mockSuccessResponse([relationshipTypeResponse]);

    const response = await app.inject({
      method: "GET",
      url: "/api/ci-relationship-types",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: [relationshipTypeResponse],
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/ci-relationship-types",
    );
    expect(options.method).toBe("GET");
  });

  it("비활성 유형을 포함한 전체 CI 관계 유형을 조회한다", async () => {
    const disabledType = {
      ...relationshipTypeResponse,
      id: 2,
      code: "DEPENDS_ON",
      name: "의존",
      enabled: false,
    };

    mockSuccessResponse([
      relationshipTypeResponse,
      disabledType,
    ]);

    const response = await app.inject({
      method: "GET",
      url: "/api/ci-relationship-types/all",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: [
        relationshipTypeResponse,
        disabledType,
      ],
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/ci-relationship-types/all",
    );
    expect(options.method).toBe("GET");
  });

  it("CI 관계 유형을 생성하고 Backend에 요청 본문을 전달한다", async () => {
    const createdType = {
      ...relationshipTypeResponse,
      ...createRelationshipTypeRequest,
      id: 3,
    };

    mockSuccessResponse(createdType);

    const response = await app.inject({
      method: "POST",
      url: "/api/ci-relationship-types",
      headers: {
        cookie: cookieHeader,
      },
      payload: createRelationshipTypeRequest,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: createdType,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-relationship-types");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(
      createRelationshipTypeRequest,
    );
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
  });

  it("CI 관계 유형을 수정하고 Backend에 요청 본문을 전달한다", async () => {
    const updatedType = {
      ...relationshipTypeResponse,
      ...updateRelationshipTypeRequest,
    };

    mockSuccessResponse(updatedType);

    const response = await app.inject({
      method: "PUT",
      url: "/api/ci-relationship-types/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: updateRelationshipTypeRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: updatedType,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-relationship-types/1");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toEqual(
      updateRelationshipTypeRequest,
    );
  });

  it("CI 관계 유형을 활성화한다", async () => {
    mockSuccessResponse(relationshipTypeResponse);

    const response = await app.inject({
      method: "PATCH",
      url: "/api/ci-relationship-types/1/enable",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: relationshipTypeResponse,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/ci-relationship-types/1/enable",
    );
    expect(options.method).toBe("PATCH");
  });

  it("CI 관계 유형을 비활성화한다", async () => {
    const disabledType = {
      ...relationshipTypeResponse,
      enabled: false,
    };

    mockSuccessResponse(disabledType);

    const response = await app.inject({
      method: "PATCH",
      url: "/api/ci-relationship-types/1/disable",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: disabledType,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/ci-relationship-types/1/disable",
    );
    expect(options.method).toBe("PATCH");
  });

  it("CI 관계 유형 생성 시 필수 항목이 누락되면 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/ci-relationship-types",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        name: "호스팅",
        sortOrder: 1,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("CI 관계 유형 수정 시 필수 항목이 누락되면 거부한다", async () => {
    const response = await app.inject({
      method: "PUT",
      url: "/api/ci-relationship-types/1",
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

  it("잘못된 CI 관계 유형 ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/ci-relationship-types/invalid/enable",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items/10/relationships",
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
      url: "/api/configuration-items/invalid/relationships",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 관계 ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/ci-relationships/invalid",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("CI 관계 등록 시 필수 항목이 누락되면 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/configuration-items/10/relationships",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        targetCiId: 20,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 관계 방향은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items/10/relationships?direction=INVALID",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 관계 상태는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items/10/relationships?status=INVALID",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 관계 유형 ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/configuration-items/10/relationships?relationshipTypeId=0",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("관계 비활성화 사유가 누락되면 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/ci-relationships/100/deactivate",
      headers: {
        cookie: cookieHeader,
      },
      payload: {},
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("관계 비활성화 사유가 공백이면 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/ci-relationships/100/deactivate",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        reason: "   ",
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
          code: "CI_RELATIONSHIP_001",
          message: "CI 관계를 찾을 수 없습니다.",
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
      url: "/api/ci-relationships/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "CI_RELATIONSHIP_001",
      message: "CI 관계를 찾을 수 없습니다.",
    });
  });
});

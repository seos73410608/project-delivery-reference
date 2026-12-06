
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

describe("CI Type routes", () => {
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

  const ciTypeResponse = {
    id: 1,
    code: "SERVER",
    name: "서버",
    parentId: null,
    description: "서버 CI 유형",
    assignable: true,
    enabled: true,
    sortOrder: 1,
  };

  const createRequest = {
    code: "DATABASE",
    name: "데이터베이스",
    parentId: null,
    description: "데이터베이스 CI 유형",
    assignable: true,
    sortOrder: 2,
  };

  const updateRequest = {
    name: "데이터베이스 서버",
    parentId: null,
    description: "수정된 데이터베이스 CI 유형",
    assignable: true,
    sortOrder: 3,
  };

  const attributeDefinitions = [
    {
      id: 10,
      parentId: null,
      ciTypeId: 1,
      attributeKey: "hardware",
      displayName: "하드웨어",
      nodeType: "GROUP",
      dataType: null,
      referenceType: null,
      displayFormat: null,
      displayOrder: 1,
      enabled: true,
      description: "하드웨어 정보",
      children: [
        {
          id: 11,
          parentId: 10,
          ciTypeId: 1,
          attributeKey: "hostname",
          displayName: "호스트명",
          nodeType: "FIELD",
          dataType: "STRING",
          referenceType: null,
          displayFormat: null,
          displayOrder: 1,
          enabled: true,
          description: "서버 호스트명",
          children: [],
        },
      ],
    },
  ];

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

  it("CI Type 전체 목록을 조회하고 Backend Bearer 토큰을 전달한다", async () => {
    mockSuccessResponse([ciTypeResponse]);

    const response = await app.inject({
      method: "GET",
      url: "/api/ci-types",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: [ciTypeResponse],
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-types");

    expect(options).toMatchObject({
      method: "GET",
      headers: {
        Authorization: "Bearer test-access-token",
      },
    });
  });

  it("CI Type 상세 정보를 조회한다", async () => {
    mockSuccessResponse(ciTypeResponse);

    const response = await app.inject({
      method: "GET",
      url: "/api/ci-types/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: ciTypeResponse,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-types/1");
    expect(options.method).toBe("GET");
  });

  it("CI Type의 속성 정의 트리를 조회한다", async () => {
    mockSuccessResponse(attributeDefinitions);

    const response = await app.inject({
      method: "GET",
      url: "/api/ci-types/1/attribute-definitions",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: attributeDefinitions,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/ci-types/1/attribute-definitions",
    );

    expect(options.method).toBe("GET");
  });

  it("CI Type을 등록하고 Backend에 요청 본문을 전달한다", async () => {
    mockSuccessResponse({
      ...ciTypeResponse,
      id: 2,
      code: "DATABASE",
      name: "데이터베이스",
      sortOrder: 2,
    });

    const response = await app.inject({
      method: "POST",
      url: "/api/ci-types",
      headers: {
        cookie: cookieHeader,
      },
      payload: createRequest,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: {
        id: 2,
        code: "DATABASE",
        name: "데이터베이스",
      },
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-types");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(createRequest);
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
  });

  it("CI Type을 수정하고 Backend에 요청 본문을 전달한다", async () => {
    mockSuccessResponse({
      ...ciTypeResponse,
      name: updateRequest.name,
      description: updateRequest.description,
      sortOrder: updateRequest.sortOrder,
    });

    const response = await app.inject({
      method: "PUT",
      url: "/api/ci-types/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: updateRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: {
        id: 1,
        name: "데이터베이스 서버",
        sortOrder: 3,
      },
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-types/1");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toEqual(updateRequest);
  });

  it("CI Type을 활성화한다", async () => {
    mockSuccessResponse({
      ...ciTypeResponse,
      enabled: true,
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/ci-types/1/enable",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: {
        id: 1,
        enabled: true,
      },
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-types/1/enable");
    expect(options.method).toBe("PATCH");
  });

  it("CI Type을 비활성화하고 null 데이터를 반환한다", async () => {
    mockSuccessResponse(null);

    const response = await app.inject({
      method: "PATCH",
      url: "/api/ci-types/1/disable",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: null,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-types/1/disable");
    expect(options.method).toBe("PATCH");
  });

  it("CI Type을 삭제하고 null 데이터를 반환한다", async () => {
    mockSuccessResponse(null);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/ci-types/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: null,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/ci-types/1");
    expect(options.method).toBe("DELETE");
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/ci-types",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 CI Type ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/ci-types/invalid",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("CI Type 등록 시 필수 항목이 누락되면 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/ci-types",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        name: "데이터베이스",
        assignable: true,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("CI Type 수정 시 sortOrder가 누락되면 거부한다", async () => {
    const response = await app.inject({
      method: "PUT",
      url: "/api/ci-types/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        name: "데이터베이스",
        assignable: true,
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
          code: "CI_TYPE_001",
          message: "CI Type을 찾을 수 없습니다.",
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
      url: "/api/ci-types/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "CI_TYPE_001",
      message: "CI Type을 찾을 수 없습니다.",
    });
  });
});

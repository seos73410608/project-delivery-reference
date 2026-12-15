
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

describe("Database Instance routes", () => {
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

  const databaseInstanceResponse = {
    id: 1,
    instanceName: "ORACLE-PROD-01",
    dbmsProduct: "Oracle",
    dbmsVersion: "19c",
    environment: "PROD",
    importance: "CRITICAL",
    status: "ACTIVE",
    description: "운영 Oracle 데이터베이스 인스턴스",
    ciId: null,
    ciCode: null,
    ciName: null,
    ciTypeId: null,
    ciTypeCode: null,
    ciTypeName: null,
    ciStatus: null,
    createdAt: "2026-12-01T09:00:00",
    updatedAt: "2026-12-06T09:00:00",
  };

  const pageResponse = {
    content: [databaseInstanceResponse],
    totalElements: 1,
    totalPages: 1,
    size: 10,
    number: 0,
    numberOfElements: 1,
    first: true,
    last: true,
    empty: false,
  };

  const createDatabaseInstanceRequest = {
    instanceName: "ORACLE-PROD-01",
    dbmsProduct: "Oracle",
    dbmsVersion: "19c",
    environment: "PROD",
    importance: "CRITICAL",
    status: "ACTIVE",
    description: "운영 Oracle 데이터베이스 인스턴스",
  };

  const updateDatabaseInstanceRequest = {
    instanceName: "ORACLE-PROD-01-UPDATED",
    dbmsProduct: "Oracle",
    dbmsVersion: "21c",
    environment: "PROD",
    importance: "HIGH",
    status: "ACTIVE",
    description: "수정된 운영 Oracle 데이터베이스 인스턴스",
  };

  const registeredDatabaseInstanceResponse = {
    ...databaseInstanceResponse,
    id: 2,
    instanceName: "ORACLE-PROD-02",
  };

  const updatedDatabaseInstanceResponse = {
    ...databaseInstanceResponse,
    ...updateDatabaseInstanceRequest,
    updatedAt: "2026-12-15T10:00:00",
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

  function mockCreatedResponse(data: unknown) {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스 인스턴스가 등록되었습니다.",
          data,
        }),
        {
          status: 201,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );
  }

  it("데이터베이스 인스턴스를 검색하고 페이지 응답을 반환한다", async () => {
    mockSuccessResponse(pageResponse);

    const response = await app.inject({
      method: "GET",
      url: "/api/database-instances?keyword=Oracle&environment=PROD&status=ACTIVE&sortBy=instanceName&direction=DESC&page=0&size=10",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: pageResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];
    const backendUrl = new URL(url);

    expect(backendUrl.pathname).toBe("/api/database-instances");
    expect(backendUrl.searchParams.get("keyword")).toBe("Oracle");
    expect(backendUrl.searchParams.get("environment")).toBe("PROD");
    expect(backendUrl.searchParams.get("status")).toBe("ACTIVE");
    expect(backendUrl.searchParams.get("sortBy")).toBe("instanceName");
    expect(backendUrl.searchParams.get("direction")).toBe("DESC");
    expect(backendUrl.searchParams.get("page")).toBe("0");
    expect(backendUrl.searchParams.get("size")).toBe("10");

    expect(options).toMatchObject({
      method: "GET",
      headers: {
        Authorization: "Bearer test-access-token",
      },
    });
  });

  it("검색 조건 없이 데이터베이스 인스턴스 목록을 조회한다", async () => {
    mockSuccessResponse(pageResponse);

    const response = await app.inject({
      method: "GET",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      data: pageResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/database-instances");
    expect(new URL(url).search).toBe("");
    expect(options.method).toBe("GET");
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/database-instances",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 환경 값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/database-instances?environment=PRODUCTION",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 상태 값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/database-instances?status=MAINTENANCE",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 페이지 번호와 페이지 크기는 Backend 호출 전에 거부한다", async () => {
    const negativePageResponse = await app.inject({
      method: "GET",
      url: "/api/database-instances?page=-1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(negativePageResponse.statusCode).toBe(400);

    const zeroSizeResponse = await app.inject({
      method: "GET",
      url: "/api/database-instances?size=0",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(zeroSizeResponse.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Backend 오류의 상태 코드와 오류 코드를 유지한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          code: "DATABASE_INSTANCE_001",
          message: "데이터베이스 인스턴스를 찾을 수 없습니다.",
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
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "DATABASE_INSTANCE_001",
      message: "데이터베이스 인스턴스를 찾을 수 없습니다.",
    });
  });

  it("CI 연결 없이 데이터베이스 인스턴스를 등록한다", async () => {
    mockCreatedResponse(registeredDatabaseInstanceResponse);

    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: createDatabaseInstanceRequest,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "데이터베이스 인스턴스가 등록되었습니다.",
      data: registeredDatabaseInstanceResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/database-instances");
    expect(options).toMatchObject({
      method: "POST",
      headers: {
        Authorization: "Bearer test-access-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(createDatabaseInstanceRequest),
    });
  });

  it("기존 DATABASE CI를 연결하여 데이터베이스 인스턴스를 등록한다", async () => {
    const request = {
      ...createDatabaseInstanceRequest,
      ciId: 100,
    };

    const responseData = {
      ...registeredDatabaseInstanceResponse,
      ciId: 100,
      ciCode: "CI-DB-001",
      ciName: "ORACLE-PROD-CI",
      ciTypeId: 10,
      ciTypeCode: "DATABASE",
      ciTypeName: "Database",
      ciStatus: "ACTIVE",
    };

    mockCreatedResponse(responseData);

    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: request,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      data: responseData,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/database-instances");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(request);
  });

  it("신규 DATABASE CI 정보를 함께 전달하여 데이터베이스 인스턴스를 등록한다", async () => {
    const request = {
      ...createDatabaseInstanceRequest,
      ciName: "ORACLE-PROD-CI",
      ciTypeId: 10,
      managerId: 1,
      location: "서울 데이터센터",
      ciDescription: "운영 Oracle 데이터베이스 CI",
    };

    const responseData = {
      ...registeredDatabaseInstanceResponse,
      ciId: 101,
      ciCode: "CI-DB-101",
      ciName: "ORACLE-PROD-CI",
      ciTypeId: 10,
      ciTypeCode: "DATABASE",
      ciTypeName: "Database",
      ciStatus: "PLANNED",
    };

    mockCreatedResponse(responseData);

    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: request,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      data: responseData,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/database-instances");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(request);
  });

  it("필수 등록 정보가 누락되면 Backend 호출 전에 거부한다", async () => {
    const {
      instanceName: _instanceName,
      ...requestWithoutInstanceName
    } = createDatabaseInstanceRequest;

    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: requestWithoutInstanceName,
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 중요도 값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createDatabaseInstanceRequest,
        importance: "URGENT",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("CI ID와 신규 CI 생성 정보를 동시에 전달하면 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createDatabaseInstanceRequest,
        ciId: 100,
        ciName: "ORACLE-PROD-CI",
        ciTypeId: 10,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("신규 CI 생성 시 CI 이름과 CI 유형 ID 중 하나만 전달하면 거부한다", async () => {
    const responseWithoutCiTypeId = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createDatabaseInstanceRequest,
        ciName: "ORACLE-PROD-CI",
      },
    });

    expect(responseWithoutCiTypeId.statusCode).toBe(400);

    const responseWithoutCiName = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createDatabaseInstanceRequest,
        ciTypeId: 10,
      },
    });

    expect(responseWithoutCiName.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("등록 요청에 세션 쿠키가 없으면 Backend 호출 없이 401을 반환한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      payload: createDatabaseInstanceRequest,
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("등록 Backend 오류의 상태 코드와 오류 코드를 유지한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          code: "DATABASE_INSTANCE_002",
          message: "데이터베이스 인스턴스 등록에 실패했습니다.",
          data: null,
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances",
      headers: {
        cookie: cookieHeader,
      },
      payload: createDatabaseInstanceRequest,
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      success: false,
      code: "DATABASE_INSTANCE_002",
      message: "데이터베이스 인스턴스 등록에 실패했습니다.",
    });
  });

  // Database Instance 수정 테스트

  it("데이터베이스 인스턴스 정보를 수정한다", async () => {
    mockSuccessResponse(updatedDatabaseInstanceResponse);

    const response = await app.inject({
      method: "PUT",
      url: "/api/database-instances/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: updateDatabaseInstanceRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "데이터베이스 인스턴스 정보를 수정했습니다.",
      data: updatedDatabaseInstanceResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/database-instances/1");
    expect(options).toMatchObject({
      method: "PUT",
      headers: {
        Authorization: "Bearer test-access-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateDatabaseInstanceRequest),
    });
  });

  it("수정 요청의 필수 필드가 누락되면 Backend 호출 전에 거부한다", async () => {
    const {
      instanceName: _instanceName,
      ...requestWithoutInstanceName
    } = updateDatabaseInstanceRequest;

    const response = await app.inject({
      method: "PUT",
      url: "/api/database-instances/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: requestWithoutInstanceName,
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("수정 요청에 지원하지 않는 중요도·환경·상태 값이 있으면 거부한다", async () => {
    const invalidRequests = [
      {
        ...updateDatabaseInstanceRequest,
        importance: "URGENT",
      },
      {
        ...updateDatabaseInstanceRequest,
        environment: "PRODUCTION",
      },
      {
        ...updateDatabaseInstanceRequest,
        status: "MAINTENANCE",
      },
    ];

    for (const payload of invalidRequests) {
      const response = await app.inject({
        method: "PUT",
        url: "/api/database-instances/1",
        headers: {
          cookie: cookieHeader,
        },
        payload,
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 데이터베이스 인스턴스 ID는 Backend 호출 전에 거부한다", async () => {
    const invalidIds = ["0", "-1", "abc", "1.5"];

    for (const id of invalidIds) {
      const response = await app.inject({
        method: "PUT",
        url: `/api/database-instances/${id}`,
        headers: {
          cookie: cookieHeader,
        },
        payload: updateDatabaseInstanceRequest,
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("수정 요청에 세션 쿠키가 없으면 Backend 호출 없이 401을 반환한다", async () => {
    const response = await app.inject({
      method: "PUT",
      url: "/api/database-instances/1",
      payload: updateDatabaseInstanceRequest,
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("수정 Backend 오류의 상태 코드와 오류 코드를 유지한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          code: "DATABASE_INSTANCE_003",
          message: "데이터베이스 인스턴스를 찾을 수 없습니다.",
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
      method: "PUT",
      url: "/api/database-instances/999",
      headers: {
        cookie: cookieHeader,
      },
      payload: updateDatabaseInstanceRequest,
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "DATABASE_INSTANCE_003",
      message: "데이터베이스 인스턴스를 찾을 수 없습니다.",
    });
  });


  // Database Instance 상태 변경 테스트

  it("데이터베이스 인스턴스 상태를 변경한다", async () => {
    const request = {
      status: "INACTIVE",
    };

    const responseData = {
      ...databaseInstanceResponse,
      status: "INACTIVE",
      updatedAt: "2026-12-16T08:00:00",
    };

    mockSuccessResponse(responseData);

    const response = await app.inject({
      method: "PATCH",
      url: "/api/database-instances/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: request,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "데이터베이스 인스턴스 상태를 변경했습니다.",
      data: responseData,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/database-instances/1/status",
    );
    expect(options).toMatchObject({
      method: "PATCH",
      headers: {
        Authorization: "Bearer test-access-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });
  });

  it("상태 변경 요청에 상태 값이 누락되면 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/database-instances/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: {},
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 상태 값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/database-instances/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        status: "MAINTENANCE",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 상태 변경 대상 ID는 Backend 호출 전에 거부한다", async () => {
    const invalidIds = ["0", "-1", "abc", "1.5"];

    for (const id of invalidIds) {
      const response = await app.inject({
        method: "PATCH",
        url: `/api/database-instances/${id}/status`,
        headers: {
          cookie: cookieHeader,
        },
        payload: {
          status: "INACTIVE",
        },
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("상태 변경 요청에 세션 쿠키가 없으면 Backend 호출 없이 401을 반환한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/database-instances/1/status",
      payload: {
        status: "INACTIVE",
      },
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("상태 변경 Backend 오류의 상태 코드와 오류 코드를 유지한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          code: "DATABASE_INSTANCE_004",
          message: "데이터베이스 인스턴스 상태를 변경할 수 없습니다.",
          data: null,
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const response = await app.inject({
      method: "PATCH",
      url: "/api/database-instances/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        status: "INACTIVE",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      success: false,
      code: "DATABASE_INSTANCE_004",
      message: "데이터베이스 인스턴스 상태를 변경할 수 없습니다.",
    });
  });
});

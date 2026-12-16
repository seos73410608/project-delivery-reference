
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

describe("Database routes", () => {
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

  const createDatabaseRequest = {
    databaseName: "CUSTOMER_DB",
    purpose: "고객 정보 관리",
    importance: "CRITICAL",
    status: "ACTIVE",
    description: "운영 고객 데이터베이스",
  };

  const databaseResponse = {
    id: 1,
    databaseInstanceId: 10,
    instanceName: "ORACLE-PROD-01",
    databaseName: "CUSTOMER_DB",
    purpose: "고객 정보 관리",
    importance: "CRITICAL",
    status: "ACTIVE",
    description: "운영 고객 데이터베이스",
    createdAt: "2026-12-16T08:00:00",
    updatedAt: "2026-12-16T08:00:00",
  };

  const databaseListResponse = [
    databaseResponse,
    {
      ...databaseResponse,
      id: 2,
      databaseName: "ORDER_DB",
      importance: "HIGH",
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

  function mockBackendResponse(
    data: unknown,
    status = 200,
    message = "데이터베이스를 조회했습니다.",
  ) {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          message,
          data,
        }),
        {
          status,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );
  }

  function mockCreatedResponse(data: unknown) {
    mockBackendResponse(data, 201, "데이터베이스를 등록했습니다.");
  }

  it("데이터베이스를 등록하고 Backend 요청 경로와 Body를 전달한다", async () => {
    mockCreatedResponse(databaseResponse);

    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances/10/databases",
      headers: {
        cookie: cookieHeader,
      },
      payload: createDatabaseRequest,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "데이터베이스가 등록되었습니다.",
      data: databaseResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/database-instances/10/databases",
    );

    expect(options).toMatchObject({
      method: "POST",
      headers: {
        Authorization: "Bearer test-access-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(createDatabaseRequest),
    });
  });

  it("선택 필드 없이 데이터베이스를 등록한다", async () => {
    const request = {
      databaseName: "LOG_DB",
      importance: "MEDIUM",
      status: "PLANNED",
    };

    const responseData = {
      ...databaseResponse,
      databaseName: "LOG_DB",
      purpose: null,
      importance: "MEDIUM",
      status: "PLANNED",
      description: null,
    };

    mockCreatedResponse(responseData);

    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances/10/databases",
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

    expect(new URL(url).pathname).toBe(
      "/api/database-instances/10/databases",
    );
    expect(JSON.parse(options.body)).toEqual(request);
  });

  it("필수 등록 정보가 누락되면 Backend 호출 전에 거부한다", async () => {
    const invalidRequests = [
      {
        purpose: "고객 정보 관리",
        importance: "CRITICAL",
        status: "ACTIVE",
      },
      {
        databaseName: "CUSTOMER_DB",
        status: "ACTIVE",
      },
      {
        databaseName: "CUSTOMER_DB",
        importance: "CRITICAL",
      },
    ];

    for (const payload of invalidRequests) {
      const response = await app.inject({
        method: "POST",
        url: "/api/database-instances/10/databases",
        headers: {
          cookie: cookieHeader,
        },
        payload,
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 중요도 값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances/10/databases",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createDatabaseRequest,
        importance: "URGENT",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 상태 값은 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances/10/databases",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        ...createDatabaseRequest,
        status: "MAINTENANCE",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 데이터베이스 인스턴스 ID는 Backend 호출 전에 거부한다", async () => {
    const invalidIds = ["0", "-1", "abc", "1.5"];

    for (const instanceId of invalidIds) {
      const response = await app.inject({
        method: "POST",
        url: `/api/database-instances/${instanceId}/databases`,
        headers: {
          cookie: cookieHeader,
        },
        payload: createDatabaseRequest,
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("세션 쿠키가 없으면 Backend 호출 없이 401을 반환한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/database-instances/10/databases",
      payload: createDatabaseRequest,
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Backend의 인스턴스 미존재 및 데이터베이스 이름 중복 오류를 전달한다", async () => {
    const errorCases = [
      {
        status: 404,
        code: "CMDB_DATABASE_002",
        message: "데이터베이스 인스턴스를 찾을 수 없습니다.",
      },
      {
        status: 409,
        code: "CMDB_DATABASE_006",
        message:
          "동일한 데이터베이스 인스턴스에 같은 이름의 데이터베이스가 이미 존재합니다.",
      },
    ];

    for (const errorCase of errorCases) {
      fetchMock.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: false,
            code: errorCase.code,
            message: errorCase.message,
            data: null,
          }),
          {
            status: errorCase.status,
            headers: {
              "Content-Type": "application/json",
            },
          },
        ),
      );

      const response = await app.inject({
        method: "POST",
        url: "/api/database-instances/10/databases",
        headers: {
          cookie: cookieHeader,
        },
        payload: createDatabaseRequest,
      });

      expect(response.statusCode).toBe(errorCase.status);
      expect(response.json()).toMatchObject({
        success: false,
        code: errorCase.code,
        message: errorCase.message,
      });
    }

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("검색 조건을 Backend에 전달하고 데이터베이스 목록을 조회한다", async () => {
    mockBackendResponse(databaseListResponse);

    const response = await app.inject({
      method: "GET",
      url: "/api/databases?databaseInstanceId=10&importance=CRITICAL&status=ACTIVE&keyword=CUSTOMER",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "데이터베이스 목록을 조회했습니다.",
      data: databaseListResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];
    const parsedUrl = new URL(url);

    expect(parsedUrl.pathname).toBe("/api/databases");
    expect(parsedUrl.searchParams.get("databaseInstanceId")).toBe("10");
    expect(parsedUrl.searchParams.get("importance")).toBe("CRITICAL");
    expect(parsedUrl.searchParams.get("status")).toBe("ACTIVE");
    expect(parsedUrl.searchParams.get("keyword")).toBe("CUSTOMER");

    expect(options).toMatchObject({
      method: "GET",
      headers: {
        Authorization: "Bearer test-access-token",
      },
    });
  });

  it("검색 조건 없이 데이터베이스 전체 목록을 조회한다", async () => {
    mockBackendResponse(databaseListResponse);

    const response = await app.inject({
      method: "GET",
      url: "/api/databases",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toEqual(databaseListResponse);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/databases");
    expect(new URL(url).search).toBe("");
    expect(options.method).toBe("GET");
  });

  it("지원하지 않는 검색 조건은 Backend 호출 전에 거부한다", async () => {
    const invalidUrls = [
      "/api/databases?databaseInstanceId=0",
      "/api/databases?databaseInstanceId=abc",
      "/api/databases?importance=URGENT",
      "/api/databases?status=MAINTENANCE",
    ];

    for (const url of invalidUrls) {
      const response = await app.inject({
        method: "GET",
        url,
        headers: {
          cookie: cookieHeader,
        },
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("데이터베이스 단건 조회 요청을 Backend에 전달한다", async () => {
    mockBackendResponse(databaseResponse);

    const response = await app.inject({
      method: "GET",
      url: "/api/databases/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "데이터베이스를 조회했습니다.",
      data: databaseResponse,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/databases/1");
    expect(options.method).toBe("GET");
  });

  it("잘못된 데이터베이스 ID는 Backend 호출 전에 거부한다", async () => {
    const invalidIds = ["0", "-1", "abc", "1.5"];

    for (const id of invalidIds) {
      const response = await app.inject({
        method: "GET",
        url: `/api/databases/${id}`,
        headers: {
          cookie: cookieHeader,
        },
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Backend의 데이터베이스 미존재 오류를 전달한다", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          code: "CMDB_DATABASE_001",
          message: "데이터베이스를 찾을 수 없습니다.",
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
      url: "/api/databases/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "CMDB_DATABASE_001",
      message: "데이터베이스를 찾을 수 없습니다.",
    });
  });

  it("인스턴스별 데이터베이스 목록을 조회한다", async () => {
    mockBackendResponse(
      databaseListResponse,
      200,
      "인스턴스별 데이터베이스 목록을 조회했습니다.",
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/database-instances/10/databases",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "인스턴스별 데이터베이스 목록을 조회했습니다.",
      data: databaseListResponse,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/database-instances/10/databases",
    );
    expect(options.method).toBe("GET");
  });

  it("잘못된 인스턴스 ID는 인스턴스별 조회 전에 거부한다", async () => {
    const invalidIds = ["0", "-1", "abc", "1.5"];

    for (const instanceId of invalidIds) {
      const response = await app.inject({
        method: "GET",
        url: `/api/database-instances/${instanceId}/databases`,
        headers: {
          cookie: cookieHeader,
        },
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("세션 쿠키가 없으면 조회 요청도 Backend 호출 없이 401을 반환한다", async () => {
    const urls = [
      "/api/databases",
      "/api/databases/1",
      "/api/database-instances/10/databases",
    ];

    for (const url of urls) {
      const response = await app.inject({
        method: "GET",
        url,
      });

      expect(response.statusCode).toBe(401);
      expect(response.json()).toMatchObject({
        success: false,
        code: "UNAUTHORIZED",
      });
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("데이터베이스 정보를 수정하고 Backend 요청 경로와 Body를 전달한다", async () => {
    const updateRequest = {
      databaseName: "CUSTOMER_DB_V2",
      purpose: "고객 정보 관리 및 통합",
      importance: "HIGH",
      status: "ACTIVE",
      description: "수정된 운영 고객 데이터베이스",
    };

    const updatedResponse = {
      ...databaseResponse,
      ...updateRequest,
    };

    mockBackendResponse(
      updatedResponse,
      200,
      "데이터베이스 정보를 수정했습니다.",
    );

    const response = await app.inject({
      method: "PUT",
      url: "/api/databases/1",
      headers: {
        cookie: cookieHeader,
      },
      payload: updateRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "데이터베이스 정보를 수정했습니다.",
      data: updatedResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/databases/1");

    expect(options).toMatchObject({
      method: "PUT",
      headers: {
        Authorization: "Bearer test-access-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateRequest),
    });
  });

  it("필수 수정 정보가 누락되면 Backend 호출 전에 거부한다", async () => {
    const invalidRequests = [
      {
        purpose: "고객 정보 관리",
        importance: "CRITICAL",
        status: "ACTIVE",
      },
      {
        databaseName: "CUSTOMER_DB",
        status: "ACTIVE",
      },
      {
        databaseName: "CUSTOMER_DB",
        importance: "CRITICAL",
      },
    ];

    for (const payload of invalidRequests) {
      const response = await app.inject({
        method: "PUT",
        url: "/api/databases/1",
        headers: {
          cookie: cookieHeader,
        },
        payload,
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("지원하지 않는 중요도 및 상태 값은 Backend 호출 전에 거부한다", async () => {
    const invalidRequests = [
      {
        ...createDatabaseRequest,
        importance: "URGENT",
      },
      {
        ...createDatabaseRequest,
        status: "MAINTENANCE",
      },
    ];

    for (const payload of invalidRequests) {
      const response = await app.inject({
        method: "PUT",
        url: "/api/databases/1",
        headers: {
          cookie: cookieHeader,
        },
        payload,
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 데이터베이스 ID는 Backend 호출 전에 거부한다", async () => {
    const invalidIds = ["0", "-1", "abc", "1.5"];

    for (const id of invalidIds) {
      const response = await app.inject({
        method: "PUT",
        url: `/api/databases/${id}`,
        headers: {
          cookie: cookieHeader,
        },
        payload: createDatabaseRequest,
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Backend의 데이터베이스 미존재 및 이름 중복 오류를 전달한다", async () => {
    const errorCases = [
      {
        status: 404,
        code: "CMDB_DATABASE_001",
        message: "데이터베이스를 찾을 수 없습니다.",
      },
      {
        status: 409,
        code: "CMDB_DATABASE_006",
        message:
          "동일한 데이터베이스 인스턴스에 같은 이름의 데이터베이스가 이미 존재합니다.",
      },
    ];

    for (const errorCase of errorCases) {
      fetchMock.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: false,
            code: errorCase.code,
            message: errorCase.message,
            data: null,
          }),
          {
            status: errorCase.status,
            headers: {
              "Content-Type": "application/json",
            },
          },
        ),
      );

      const response = await app.inject({
        method: "PUT",
        url: "/api/databases/1",
        headers: {
          cookie: cookieHeader,
        },
        payload: createDatabaseRequest,
      });

      expect(response.statusCode).toBe(errorCase.status);
      expect(response.json()).toMatchObject({
        success: false,
        code: errorCase.code,
        message: errorCase.message,
      });
    }

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("세션 쿠키가 없으면 수정 요청도 Backend 호출 없이 401을 반환한다", async () => {
    const response = await app.inject({
      method: "PUT",
      url: "/api/databases/1",
      payload: createDatabaseRequest,
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("데이터베이스 상태를 변경하고 Backend 요청 경로와 Body를 전달한다", async () => {
    const statusRequest = {
      status: "INACTIVE",
    };

    const changedResponse = {
      ...databaseResponse,
      status: "INACTIVE",
    };

    mockBackendResponse(
      changedResponse,
      200,
      "데이터베이스 상태를 변경했습니다.",
    );

    const response = await app.inject({
      method: "PATCH",
      url: "/api/databases/1/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: statusRequest,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      message: "데이터베이스 상태를 변경했습니다.",
      data: changedResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/databases/1/status");

    expect(options).toMatchObject({
      method: "PATCH",
      headers: {
        Authorization: "Bearer test-access-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(statusRequest),
    });
  });

  it("상태 변경 값이 누락되거나 지원하지 않는 값이면 Backend 호출 전에 거부한다", async () => {
    const invalidRequests = [
      {},
      {
        status: "MAINTENANCE",
      },
      {
        status: "ACTIVE",
        importance: "HIGH",
      },
    ];

    for (const payload of invalidRequests) {
      const response = await app.inject({
        method: "PATCH",
        url: "/api/databases/1/status",
        headers: {
          cookie: cookieHeader,
        },
        payload,
      });

      expect(response.statusCode).toBe(400);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 데이터베이스 ID는 상태 변경 Backend 호출 전에 거부한다", async () => {
    const invalidIds = ["0", "-1", "abc", "1.5"];

    for (const id of invalidIds) {
      const response = await app.inject({
        method: "PATCH",
        url: `/api/databases/${id}/status`,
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

  it("Backend의 데이터베이스 미존재 오류를 상태 변경 응답으로 전달한다", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          code: "CMDB_DATABASE_001",
          message: "데이터베이스를 찾을 수 없습니다.",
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
      method: "PATCH",
      url: "/api/databases/999/status",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        status: "INACTIVE",
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "CMDB_DATABASE_001",
      message: "데이터베이스를 찾을 수 없습니다.",
    });
  });

  it("세션 쿠키가 없으면 상태 변경 요청도 Backend 호출 없이 401을 반환한다", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/databases/1/status",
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
});

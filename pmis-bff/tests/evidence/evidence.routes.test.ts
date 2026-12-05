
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

describe("Evidence routes", () => {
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

  const evidenceResponse = {
    id: 1,
    projectId: 10,
    requirementId: 100,
    wbsId: 1000,
    evidenceKey: "EVD-001",
    evidenceType: "DOCUMENT",
    title: "서버 설치 완료 증빙",
    description: "서버 설치 완료 보고서",
    fileName: "server-installation.pdf",
    filePath: "/evidence/server-installation.pdf",
    sourceFileId: null,
    executionUuid: null,
    sourceJobId: null,
    submittedById: 1,
    submittedByName: "테스트 사용자",
    submittedAt: "2026-12-01T09:00:00",
    verificationStatus: "PENDING",
    verifiedById: null,
    verifiedByName: null,
    verifiedAt: null,
    verificationRemark: null,
    createdAt: "2026-12-01T09:00:00",
    updatedAt: "2026-12-01T09:00:00",
  };

  const createPayload = {
    evidenceType: "DOCUMENT",
    title: "서버 설치 완료 증빙",
    description: "서버 설치 완료 보고서",
    fileName: "server-installation.pdf",
    filePath: "/evidence/server-installation.pdf",
  };

  const updatePayload = {
    wbsId: 2000,
  };

  const pageResponse = {
    totalElements: 1,
    totalPages: 1,
    size: 20,
    content: [evidenceResponse],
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

  it("Evidence를 생성하고 Backend Bearer 토큰과 Body를 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: evidenceResponse,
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
      url: "/api/evidence-requirements/100/evidence",
      headers: {
        cookie: cookieHeader,
      },
      payload: createPayload,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: evidenceResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence-requirements/100/evidence",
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

  it("Evidence 상세 정보를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: evidenceResponse,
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
      url: "/api/evidence/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      evidenceResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/evidence/1");
    expect(options.method).toBe("GET");
  });

  it("프로젝트와 WBS별 Evidence 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [evidenceResponse],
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
      url: "/api/projects/10/wbs/1000/evidence",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      evidenceResponse,
    ]);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/projects/10/wbs/1000/evidence",
    );
    expect(options.method).toBe("GET");
  });

  it("Evidence 조건 검색과 Query Parameter를 전달한다", async () => {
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
      url: "/api/evidence?projectId=10&requirementId=100&wbsId=1000&keyword=서버&evidenceType=DOCUMENT&verificationStatus=PENDING&page=0&size=20&sortBy=createdAt&direction=DESC",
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

    expect(requestUrl.pathname).toBe("/api/evidence");
    expect(requestUrl.searchParams.get("projectId")).toBe("10");
    expect(requestUrl.searchParams.get("requirementId")).toBe("100");
    expect(requestUrl.searchParams.get("wbsId")).toBe("1000");
    expect(requestUrl.searchParams.get("keyword")).toBe("서버");
    expect(requestUrl.searchParams.get("evidenceType")).toBe("DOCUMENT");
    expect(requestUrl.searchParams.get("verificationStatus")).toBe("PENDING");
    expect(requestUrl.searchParams.get("page")).toBe("0");
    expect(requestUrl.searchParams.get("size")).toBe("20");
    expect(requestUrl.searchParams.get("sortBy")).toBe("createdAt");
    expect(requestUrl.searchParams.get("direction")).toBe("DESC");
    expect(options.method).toBe("GET");
  });

  it("Evidence를 수정하고 수정 Body를 Backend에 전달한다", async () => {
    const updatedResponse = {
      ...evidenceResponse,
      wbsId: 2000,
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
      url: "/api/evidence/1",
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

    expect(new URL(url).pathname).toBe("/api/evidence/1");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toEqual(
      updatePayload,
    );
  });

  it("Evidence 검증 상태를 변경한다", async () => {
    const verifiedResponse = {
      ...evidenceResponse,
      verificationStatus: "APPROVED",
      verifiedById: 1,
      verifiedByName: "테스트 사용자",
      verifiedAt: "2026-12-02T10:00:00",
      verificationRemark: "증빙 확인 완료",
    };

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: verifiedResponse,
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
      url: "/api/evidence/1/verification",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        status: "APPROVED",
        remark: "증빙 확인 완료",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject({
      verificationStatus: "APPROVED",
      verificationRemark: "증빙 확인 완료",
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/verification",
    );
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({
      status: "APPROVED",
      remark: "증빙 확인 완료",
    });
  });

  it("Evidence를 삭제하고 204 응답을 반환한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status: 204,
      }),
    );

    const response = await app.inject({
      method: "DELETE",
      url: "/api/evidence/1",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(204);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe("/api/evidence/1");
    expect(options.method).toBe("DELETE");
  });

  it("세션 쿠키가 없으면 Backend를 호출하지 않고 401을 반환한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/evidence/1",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("잘못된 Evidence ID는 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/evidence/invalid",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("필수 Evidence 생성 필드가 누락되면 400을 반환한다", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/evidence-requirements/100/evidence",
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

  it("Backend 오류의 상태 코드와 오류 코드를 유지한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          code: "EVIDENCE_001",
          message: "Evidence를 찾을 수 없습니다.",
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
      url: "/api/evidence/999",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "EVIDENCE_001",
      message: "Evidence를 찾을 수 없습니다.",
    });
  });
});

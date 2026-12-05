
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

describe("Evidence Version routes", () => {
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

  const versionResponse = {
    id: 11,
    evidenceId: 1,
    versionNumber: 2,
    evidenceType: "DOCUMENT",
    title: "서버 설치 완료 증빙 v2",
    description: "수정된 서버 설치 완료 보고서",
    fileName: "server-installation-v2.pdf",
    filePath: "/evidence/server-installation-v2.pdf",
    sourceFileId: null,
    executionUuid: null,
    sourceJobId: null,
    submittedById: 1,
    submittedAt: "2026-12-02T09:00:00",
    verificationStatus: "PENDING",
    verifiedById: null,
    verifiedAt: null,
    verificationRemark: null,
  };

  const createPayload = {
    evidenceType: "DOCUMENT",
    title: "서버 설치 완료 증빙 v2",
    description: "수정된 서버 설치 완료 보고서",
    fileName: "server-installation-v2.pdf",
    filePath: "/evidence/server-installation-v2.pdf",
  };

  const metadataResponse = {
    fileId: "file-001",
    originalFilename: "server-installation-v2.pdf",
    contentType: "application/pdf",
    fileSize: 1024,
    sha256: "a".repeat(64),
    createdAt: "2026-12-02T09:00:00",
  };

  const verificationHistoryResponse = [
    {
      id: 1,
      evidenceId: 1,
      versionNumber: 2,
      verificationStatus: "APPROVED",
      verifiedById: 1,
      verifiedAt: "2026-12-02T10:00:00",
      remark: "증빙 확인 완료",
    },
  ];

  const multipartBoundary = "----pmis-evidence-test-boundary";

  function createMultipartPayload(
    fields: Record<string, string>,
    file?: {
      filename: string;
      contentType: string;
      content: string;
    },
  ): string {
    const parts: string[] = [];

    if (file) {
      parts.push(
        `--${multipartBoundary}`,
        `Content-Disposition: form-data; name="file"; filename="${file.filename}"`,
        `Content-Type: ${file.contentType}`,
        "",
        file.content,
      );
    }

    for (const [name, value] of Object.entries(fields)) {
      parts.push(
        `--${multipartBoundary}`,
        `Content-Disposition: form-data; name="${name}"`,
        "",
        value,
      );
    }

    parts.push(`--${multipartBoundary}--`, "");

    return parts.join("\r\n");
  }

  function multipartHeaders() {
    return {
      cookie: cookieHeader,
      "content-type": `multipart/form-data; boundary=${multipartBoundary}`,
    };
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

  it("Evidence Version을 생성하고 Backend에 Body를 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: versionResponse,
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
      url: "/api/evidence/1/versions",
      headers: {
        cookie: cookieHeader,
      },
      payload: createPayload,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: versionResponse,
    });

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/versions",
    );
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );
    expect(JSON.parse(options.body)).toEqual(
      createPayload,
    );
  });

  it("Evidence Version 목록을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: [versionResponse],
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
      url: "/api/evidence/1/versions",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject([
      versionResponse,
    ]);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/versions",
    );
    expect(options.method).toBe("GET");
  });

  it("Evidence Version 상세 정보를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: versionResponse,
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
      url: "/api/evidence/1/versions/2",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      versionResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/versions/2",
    );
    expect(options.method).toBe("GET");
  });

  it("Multipart 파일을 업로드하고 Backend에 파일과 필드를 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: versionResponse,
        }),
        {
          status: 201,
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
    );

    const payload = createMultipartPayload(
      {
        evidenceType: "DOCUMENT",
        title: "서버 설치 완료 증빙 v2",
        description: "수정된 서버 설치 완료 보고서",
      },
      {
        filename: "server-installation-v2.pdf",
        contentType: "application/pdf",
        content: "test-pdf-content",
      },
    );

    const response = await app.inject({
      method: "POST",
      url: "/api/evidence/1/versions/upload",
      headers: multipartHeaders(),
      payload,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      success: true,
      code: "SUCCESS",
      data: versionResponse,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/versions/upload",
    );
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe(
      "Bearer test-access-token",
    );

    const formData = options.body as FormData;

    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get("evidenceType")).toBe("DOCUMENT");
    expect(formData.get("title")).toBe(
      "서버 설치 완료 증빙 v2",
    );
    expect(formData.get("description")).toBe(
      "수정된 서버 설치 완료 보고서",
    );

    const uploadedFile = formData.get("file");

    expect(uploadedFile).toBeInstanceOf(Blob);

    if (uploadedFile instanceof Blob) {
      expect(uploadedFile.type).toBe("application/pdf");
      expect(await uploadedFile.text()).toBe(
        "test-pdf-content",
      );
    }
  });

  it("잘못된 Multipart Evidence 유형은 Backend 호출 전에 거부한다", async () => {
    const payload = createMultipartPayload(
      {
        evidenceType: "INVALID",
        title: "잘못된 증빙",
      },
      {
        filename: "invalid.pdf",
        contentType: "application/pdf",
        content: "test-content",
      },
    );

    const response = await app.inject({
      method: "POST",
      url: "/api/evidence/1/versions/upload",
      headers: multipartHeaders(),
      payload,
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Multipart 파일 없이 업로드하면 400을 반환한다", async () => {
    const payload = createMultipartPayload({
      evidenceType: "DOCUMENT",
      title: "파일 없는 증빙",
    });

    const response = await app.inject({
      method: "POST",
      url: "/api/evidence/1/versions/upload",
      headers: multipartHeaders(),
      payload,
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Evidence Version 파일 메타데이터를 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: metadataResponse,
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
      url: "/api/evidence/1/versions/2/file/metadata",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      metadataResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/versions/2/file/metadata",
    );
    expect(options.method).toBe("GET");
  });

  it("Evidence Version 파일을 Binary로 다운로드한다", async () => {
    const fileBytes = new Uint8Array([
      0x25,
      0x50,
      0x44,
      0x46,
      0x2d,
      0x31,
      0x2e,
      0x37,
    ]);

    fetchMock.mockResolvedValue(
      new Response(fileBytes, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition":
            'attachment; filename="server-installation.pdf"',
          "Content-Length": String(fileBytes.length),
        },
      }),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/evidence/1/versions/2/file",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toContain(
      "application/pdf",
    );
    expect(response.headers["content-disposition"]).toContain(
      "server-installation.pdf",
    );
    expect(response.headers["content-length"]).toBe(
      String(fileBytes.length),
    );

    expect(response.rawPayload).toEqual(
      Buffer.from(fileBytes),
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/versions/2/file",
    );
    expect(options.method).toBe("GET");
  });

  it("다운로드 대상 파일이 없으면 404를 반환한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status: 404,
      }),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/evidence/1/versions/2/file",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      success: false,
      code: "BACKEND_REQUEST_FAILED",
    });
  });

  it("Evidence Version 검증 이력을 조회한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          code: "SUCCESS",
          data: verificationHistoryResponse,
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
      url: "/api/evidence/1/versions/2/verification-history",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject(
      verificationHistoryResponse,
    );

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/versions/2/verification-history",
    );
    expect(options.method).toBe("GET");
  });

  it("Evidence Version 검증 상태를 변경한다", async () => {
    const verifiedResponse = {
      ...versionResponse,
      verificationStatus: "APPROVED",
      verifiedById: 1,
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
      url: "/api/evidence/1/versions/2/verification",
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
      "/api/evidence/1/versions/2/verification",
    );
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({
      status: "APPROVED",
      remark: "증빙 확인 완료",
    });
  });

  it("Evidence Version을 삭제하고 삭제 사유를 Backend에 전달한다", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status: 204,
      }),
    );

    const response = await app.inject({
      method: "DELETE",
      url: "/api/evidence/1/versions/2",
      headers: {
        cookie: cookieHeader,
      },
      payload: {
        reason: "잘못 등록된 증빙 파일",
      },
    });

    expect(response.statusCode).toBe(204);

    const [url, options] = fetchMock.mock.calls[0];

    expect(new URL(url).pathname).toBe(
      "/api/evidence/1/versions/2",
    );
    expect(options.method).toBe("DELETE");
    expect(JSON.parse(options.body)).toEqual({
      reason: "잘못 등록된 증빙 파일",
    });
  });

  it("버전 번호가 0이면 Backend 호출 전에 거부한다", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/evidence/1/versions/0",
      headers: {
        cookie: cookieHeader,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("버전 삭제 사유가 누락되면 400을 반환한다", async () => {
    const response = await app.inject({
      method: "DELETE",
      url: "/api/evidence/1/versions/2",
      headers: {
        cookie: cookieHeader,
      },
      payload: {},
    });

    expect(response.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("세션 쿠키가 없으면 파일 업로드를 차단한다", async () => {
    const payload = createMultipartPayload(
      {
        evidenceType: "DOCUMENT",
        title: "서버 설치 완료 증빙",
      },
      {
        filename: "server.pdf",
        contentType: "application/pdf",
        content: "test-content",
      },
    );

    const response = await app.inject({
      method: "POST",
      url: "/api/evidence/1/versions/upload",
      headers: {
        "content-type": `multipart/form-data; boundary=${multipartBoundary}`,
      },
      payload,
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      success: false,
      code: "UNAUTHORIZED",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });
});


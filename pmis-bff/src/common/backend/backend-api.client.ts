
import { env } from "../../config/env.js";
import type {
  BackendApiBinaryResponse,
  BackendApiErrorResponse,
  BackendApiRequest,
  BackendApiResponse,
} from "./backend-api.types.js";

type BackendResponseMode =
  | "envelope"
  | "direct"
  | "binary";

export class BackendApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "BackendApiError";
  }
}

export class BackendApiClient {
  private readonly baseUrl = env.backendApiUrl;

  async request<T>(
    request: BackendApiRequest,
  ): Promise<T | null> {
    return this.execute<T>(request, "envelope") as Promise<
      T | null
    >;
  }

  /**
   * Multipart 요청
   *
   * FormData의 Content-Type은 fetch가 boundary와 함께 설정한다.
   */
  async requestMultipart<T>(
    request: BackendApiRequest & {
      body: FormData;
    },
  ): Promise<T | null> {
    return this.execute<T>(
      request,
      "envelope",
    ) as Promise<T | null>;
  }

  /**
   * Backend가 ApiResponse 래퍼 없이 반환하는 JSON 처리
   */
  async requestDirect<T>(
    request: BackendApiRequest,
  ): Promise<T | null> {
    return this.execute<T>(
      request,
      "direct",
    ) as Promise<T | null>;
  }

  /**
   * Backend 바이너리 응답 처리
   */
  async requestBinary(
    request: BackendApiRequest,
  ): Promise<BackendApiBinaryResponse | null> {
    return this.execute<BackendApiBinaryResponse>(
      request,
      "binary",
    ) as Promise<BackendApiBinaryResponse | null>;
  }

  private async execute<T>(
    request: BackendApiRequest,
    mode: BackendResponseMode,
  ): Promise<T | BackendApiBinaryResponse | null> {
    try {
      return await this.requestOnce<T>(
        request,
        request.accessToken,
        mode,
      );
    } catch (error) {
      if (
        !(error instanceof BackendApiError) ||
        error.statusCode !== 401 ||
        !request.authContext
      ) {
        throw error;
      }

      const refreshedAccessToken =
        await request.authContext.refreshAccessToken(
          request.accessToken,
        );

      return this.requestOnce<T>(
        request,
        refreshedAccessToken,
        mode,
      );
    }
  }

  private async requestOnce<T>(
    request: BackendApiRequest,
    accessToken: string,
    mode: BackendResponseMode,
  ): Promise<T | BackendApiBinaryResponse | null> {
    const url = new URL(
      request.path.replace(/^\/+/, ""),
      `${this.baseUrl}/`,
    );

    if (request.query) {
      for (const [key, value] of Object.entries(request.query)) {
        if (value === null || value === undefined) {
          continue;
        }

        if (Array.isArray(value)) {
          for (const item of value) {
            url.searchParams.append(key, String(item));
          }

          continue;
        }

        url.searchParams.set(key, String(value));
      }
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      Accept:
        mode === "binary"
          ? "*/*"
          : "application/json",
    };

    const options: RequestInit = {
      method: request.method,
      headers,
    };

    if (request.body !== undefined) {
      if (
        typeof FormData !== "undefined" &&
        request.body instanceof FormData
      ) {
        // Multipart boundary는 fetch가 자동으로 설정한다.
        options.body = request.body;
      } else {
        headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(request.body);
      }
    }

    let response: Response;

    try {
      response = await fetch(url, options);
    } catch {
      throw new BackendApiError(
        "Backend 서버에 연결할 수 없습니다.",
        "BACKEND_UNAVAILABLE",
        503,
      );
    }

    if (response.status === 204) {
      return null;
    }

    if (mode === "binary") {
      return this.readBinaryResponse(response);
    }

    return this.readJsonResponse<T>(response, mode);
  }

  private async readJsonResponse<T>(
    response: Response,
    mode: Exclude<BackendResponseMode, "binary">,
  ): Promise<T | null> {
    let result: unknown;

    try {
      const text = await response.text();

      if (!text.trim()) {
        if (response.ok) {
          return null;
        }

        throw new Error("Empty error response");
      }

      result = JSON.parse(text);
    } catch {
      throw new BackendApiError(
        "Backend 응답을 해석할 수 없습니다.",
        "INVALID_BACKEND_RESPONSE",
        502,
      );
    }

    if (
      typeof result !== "object" ||
      result === null ||
      Array.isArray(result)
    ) {
      throw new BackendApiError(
        "Backend 응답 형식이 올바르지 않습니다.",
        "INVALID_BACKEND_RESPONSE",
        502,
      );
    }

    const responseObject = result as Record<string, unknown>;

    if (mode === "direct") {
      if (!response.ok) {
        this.throwBackendError(
          response,
          responseObject as BackendApiErrorResponse,
        );
      }

      return result as T;
    }

    const envelope =
      result as BackendApiResponse<T> &
        BackendApiErrorResponse;

    if (!response.ok || envelope.success !== true) {
      this.throwBackendError(response, envelope);
    }

    return envelope.data ?? null;
  }

  private async readBinaryResponse(
    response: Response,
  ): Promise<BackendApiBinaryResponse> {
    if (!response.ok) {
      let errorResponse: BackendApiErrorResponse = {};

      try {
        const text = await response.text();

        if (text.trim()) {
          const parsed: unknown = JSON.parse(text);

          if (
            typeof parsed === "object" &&
            parsed !== null &&
            !Array.isArray(parsed)
          ) {
            errorResponse =
              parsed as BackendApiErrorResponse;
          }
        }
      } catch {
        // JSON이 아닌 오류 응답은 기본 오류로 처리한다.
      }

      this.throwBackendError(response, errorResponse);
    }

    const content = await response.arrayBuffer();

    return {
      body: new Uint8Array(content),
      contentType: response.headers.get("content-type"),
      contentDisposition: response.headers.get(
        "content-disposition",
      ),
      contentLength: response.headers.get("content-length"),
    };
  }

  private throwBackendError(
    response: Response,
    result: BackendApiErrorResponse,
  ): never {
    throw new BackendApiError(
      result.message ?? "Backend 요청에 실패했습니다.",
      result.code ?? "BACKEND_REQUEST_FAILED",
      response.status,
    );
  }
}

export const backendApiClient = new BackendApiClient();

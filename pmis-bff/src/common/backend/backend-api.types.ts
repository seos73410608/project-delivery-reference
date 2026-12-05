
export interface BackendApiResponse<T> {
  success: boolean;
  code: string;
  message?: string;
  data: T | null;
}

export type BackendHttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE";

export interface BackendApiAuthContext {
  refreshAccessToken: (
    rejectedAccessToken: string,
  ) => Promise<string>;
}

export interface BackendApiRequest {
  method: BackendHttpMethod;
  path: string;
  accessToken: string;
  authContext?: BackendApiAuthContext;
  query?: Record<
    string,
    | string
    | number
    | boolean
    | null
    | undefined
    | (string | number | boolean)[]
  >;
  body?: unknown;
}

export interface BackendApiBinaryResponse {
  body: Uint8Array;
  contentType: string | null;
  contentDisposition: string | null;
  contentLength: string | null;
}

export interface BackendApiErrorResponse {
  success?: boolean;
  code?: string;
  message?: string;
}


import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  CreateServerRequest,
  ServerRegistrationResponse,
  UpdateServerDetailRequest,
} from "../types/server.types.js";

export class ServerService {
  async createServer(
    accessToken: string,
    request: CreateServerRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ServerRegistrationResponse | null> {
    return backendApiClient.request<ServerRegistrationResponse>({
      method: "POST",
      path: "/api/servers",
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async getServerDetail(
    accessToken: string,
    ciId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<ServerRegistrationResponse | null> {
    return backendApiClient.request<ServerRegistrationResponse>({
      method: "GET",
      path: `/api/configuration-items/${ciId}/server-detail`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateServerDetail(
    accessToken: string,
    ciId: string,
    request: UpdateServerDetailRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ServerRegistrationResponse | null> {
    return backendApiClient.request<ServerRegistrationResponse>({
      method: "PUT",
      path: `/api/configuration-items/${ciId}/server-detail`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }
}

export const serverService = new ServerService();

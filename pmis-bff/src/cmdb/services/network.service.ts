
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  CreateNetworkRequest,
  NetworkRegistrationResponse,
  UpdateNetworkDetailRequest,
} from "../types/network.types.js";

export class NetworkService {
  async createNetwork(
    accessToken: string,
    request: CreateNetworkRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<NetworkRegistrationResponse | null> {
    return backendApiClient.request<NetworkRegistrationResponse>({
      method: "POST",
      path: "/api/networks",
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async getNetworkDetail(
    accessToken: string,
    ciId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<NetworkRegistrationResponse | null> {
    return backendApiClient.request<NetworkRegistrationResponse>({
      method: "GET",
      path: `/api/configuration-items/${ciId}/network-detail`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateNetworkDetail(
    accessToken: string,
    ciId: string,
    request: UpdateNetworkDetailRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<NetworkRegistrationResponse | null> {
    return backendApiClient.request<NetworkRegistrationResponse>({
      method: "PUT",
      path: `/api/configuration-items/${ciId}/network-detail`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }
}

export const networkService = new NetworkService();

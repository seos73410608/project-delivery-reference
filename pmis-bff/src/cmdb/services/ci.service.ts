
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  ChangeConfigurationItemStatusRequest,
  ConfigurationItemPageResponse,
  ConfigurationItemResponse,
  CreateConfigurationItemRequest,
  SearchConfigurationItemsRequest,
  UpdateConfigurationItemRequest,
} from "../types/ci.types.js";

export class CiService {
  async getConfigurationItems(
    accessToken: string,
    query: SearchConfigurationItemsRequest = {},
    authContext?: BackendApiAuthContext,
  ): Promise<ConfigurationItemPageResponse | null> {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        params.set(key, String(value));
      }
    }

    const queryString = params.toString();
    const path = queryString
      ? `/api/configuration-items?${queryString}`
      : "/api/configuration-items";

    return backendApiClient.request<ConfigurationItemPageResponse>({
      method: "GET",
      path,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getConfigurationItem(
    accessToken: string,
    ciId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<ConfigurationItemResponse | null> {
    return backendApiClient.request<ConfigurationItemResponse>({
      method: "GET",
      path: `/api/configuration-items/${ciId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async createConfigurationItem(
    accessToken: string,
    request: CreateConfigurationItemRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ConfigurationItemResponse | null> {
    return backendApiClient.request<ConfigurationItemResponse>({
      method: "POST",
      path: "/api/configuration-items",
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async updateConfigurationItem(
    accessToken: string,
    ciId: string,
    request: UpdateConfigurationItemRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ConfigurationItemResponse | null> {
    return backendApiClient.request<ConfigurationItemResponse>({
      method: "PUT",
      path: `/api/configuration-items/${ciId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async changeConfigurationItemStatus(
    accessToken: string,
    ciId: string,
    request: ChangeConfigurationItemStatusRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<ConfigurationItemResponse | null> {
    return backendApiClient.request<ConfigurationItemResponse>({
      method: "PATCH",
      path: `/api/configuration-items/${ciId}/status`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }
}

export const ciService = new CiService();

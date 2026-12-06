import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  CiAttributeDefinitionResponse,
  CiTypeResponse,
  CreateCiTypeRequest,
  UpdateCiTypeRequest,
} from "../types/ci-type.types.js";

export class CiTypeService {
  async getCiTypes(
    accessToken: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiTypeResponse[] | null> {
    return backendApiClient.request<CiTypeResponse[]>({
      method: "GET",
      path: "/api/ci-types",
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getCiType(
    accessToken: string,
    ciTypeId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiTypeResponse | null> {
    return backendApiClient.request<CiTypeResponse>({
      method: "GET",
      path: `/api/ci-types/${ciTypeId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getAttributeDefinitions(
    accessToken: string,
    ciTypeId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiAttributeDefinitionResponse[] | null> {
    return backendApiClient.request<CiAttributeDefinitionResponse[]>({
      method: "GET",
      path: `/api/ci-types/${ciTypeId}/attribute-definitions`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async createCiType(
    accessToken: string,
    request: CreateCiTypeRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<CiTypeResponse | null> {
    return backendApiClient.request<CiTypeResponse>({
      method: "POST",
      path: "/api/ci-types",
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async updateCiType(
    accessToken: string,
    ciTypeId: string,
    request: UpdateCiTypeRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<CiTypeResponse | null> {
    return backendApiClient.request<CiTypeResponse>({
      method: "PUT",
      path: `/api/ci-types/${ciTypeId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async enableCiType(
    accessToken: string,
    ciTypeId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiTypeResponse | null> {
    return backendApiClient.request<CiTypeResponse>({
      method: "PATCH",
      path: `/api/ci-types/${ciTypeId}/enable`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async disableCiType(
    accessToken: string,
    ciTypeId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<null> {
    return backendApiClient.request<null>({
      method: "PATCH",
      path: `/api/ci-types/${ciTypeId}/disable`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async deleteCiType(
    accessToken: string,
    ciTypeId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<null> {
    return backendApiClient.request<null>({
      method: "DELETE",
      path: `/api/ci-types/${ciTypeId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const ciTypeService = new CiTypeService();
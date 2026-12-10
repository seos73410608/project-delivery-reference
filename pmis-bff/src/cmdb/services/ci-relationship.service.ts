
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  CiRelationshipResponse,
  CiRelationshipTypeResponse,
  CreateCiRelationshipRequest,
  CreateCiRelationshipTypeRequest,
  DeactivateCiRelationshipRequest,
  GetCiRelationshipsQuery,
  UpdateCiRelationshipRequest,
  UpdateCiRelationshipTypeRequest,
} from "../types/ci-relationship.types.js";

export class CiRelationshipService {
  async createCiRelationship(
    accessToken: string,
    ciId: string,
    request: CreateCiRelationshipRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipResponse | null> {
    return backendApiClient.request<CiRelationshipResponse>({
      method: "POST",
      path: `/api/configuration-items/${ciId}/relationships`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async getCiRelationships(
    accessToken: string,
    ciId: string,
    query: GetCiRelationshipsQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipResponse[] | null> {
    const params = new URLSearchParams();

    if (query.direction !== undefined) {
      params.set("direction", query.direction);
    }

    if (query.status !== undefined) {
      params.set("status", query.status);
    }

    if (query.relationshipTypeId !== undefined) {
      params.set("relationshipTypeId", String(query.relationshipTypeId));
    }

    const queryString = params.toString();

    return backendApiClient.request<CiRelationshipResponse[]>({
      method: "GET",
      path: `/api/configuration-items/${ciId}/relationships${
        queryString ? `?${queryString}` : ""
      }`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getCiRelationship(
    accessToken: string,
    relationshipId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipResponse | null> {
    return backendApiClient.request<CiRelationshipResponse>({
      method: "GET",
      path: `/api/ci-relationships/${relationshipId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateCiRelationship(
    accessToken: string,
    relationshipId: string,
    request: UpdateCiRelationshipRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipResponse | null> {
    return backendApiClient.request<CiRelationshipResponse>({
      method: "PUT",
      path: `/api/ci-relationships/${relationshipId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async deactivateCiRelationship(
    accessToken: string,
    relationshipId: string,
    request: DeactivateCiRelationshipRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipResponse | null> {
    return backendApiClient.request<CiRelationshipResponse>({
      method: "PATCH",
      path: `/api/ci-relationships/${relationshipId}/deactivate`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async getEnabledRelationshipTypes(
    accessToken: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipTypeResponse[] | null> {
    return backendApiClient.request<CiRelationshipTypeResponse[]>({
      method: "GET",
      path: "/api/ci-relationship-types",
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getAllRelationshipTypes(
    accessToken: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipTypeResponse[] | null> {
    return backendApiClient.request<CiRelationshipTypeResponse[]>({
      method: "GET",
      path: "/api/ci-relationship-types/all",
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async createRelationshipType(
    accessToken: string,
    request: CreateCiRelationshipTypeRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipTypeResponse | null> {
    return backendApiClient.request<CiRelationshipTypeResponse>({
      method: "POST",
      path: "/api/ci-relationship-types",
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async updateRelationshipType(
    accessToken: string,
    relationshipTypeId: string,
    request: UpdateCiRelationshipTypeRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipTypeResponse | null> {
    return backendApiClient.request<CiRelationshipTypeResponse>({
      method: "PUT",
      path: `/api/ci-relationship-types/${relationshipTypeId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
      body: request,
    });
  }

  async enableRelationshipType(
    accessToken: string,
    relationshipTypeId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipTypeResponse | null> {
    return backendApiClient.request<CiRelationshipTypeResponse>({
      method: "PATCH",
      path: `/api/ci-relationship-types/${relationshipTypeId}/enable`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async disableRelationshipType(
    accessToken: string,
    relationshipTypeId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<CiRelationshipTypeResponse | null> {
    return backendApiClient.request<CiRelationshipTypeResponse>({
      method: "PATCH",
      path: `/api/ci-relationship-types/${relationshipTypeId}/disable`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const ciRelationshipService = new CiRelationshipService();

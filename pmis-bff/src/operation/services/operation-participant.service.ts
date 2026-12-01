import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import type {
  ChangeOperationParticipantPrimaryRequest,
  CloseOperationParticipantRequest,
  CreateOperationParticipantRequest,
  OperationParticipantResponse,
  OperationParticipantsQuery,
} from "../types/operation.types.js";

export class OperationParticipantService {
  async findHandoverEligibleParticipants(
    accessToken: string,
    operationId: string,
    query: OperationParticipantsQuery = {},
    authContext?: BackendApiAuthContext,
  ): Promise<OperationParticipantResponse[] | null> {
    const searchParams = new URLSearchParams();

    if (query.plannedHandoverDate) {
      searchParams.set("plannedHandoverDate", query.plannedHandoverDate);
    }

    const queryString = searchParams.toString();
    const path = `/api/operations/${operationId}/participants${
      queryString ? `?${queryString}` : ""
    }`;

    return backendApiClient.request<OperationParticipantResponse[]>({
      method: "GET",
      path,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async findAllParticipants(
    accessToken: string,
    operationId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<OperationParticipantResponse[] | null> {
    return backendApiClient.request<OperationParticipantResponse[]>({
      method: "GET",
      path: `/api/operations/${operationId}/participants/all`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async createParticipant(
    accessToken: string,
    operationId: string,
    request: CreateOperationParticipantRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<OperationParticipantResponse | null> {
    return backendApiClient.request<OperationParticipantResponse>({
      method: "POST",
      path: `/api/operations/${operationId}/participants`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async changeParticipantPrimary(
    accessToken: string,
    operationId: string,
    participantId: string,
    request: ChangeOperationParticipantPrimaryRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<OperationParticipantResponse | null> {
    return backendApiClient.request<OperationParticipantResponse>({
      method: "PATCH",
      path: `/api/operations/${operationId}/participants/${participantId}/primary`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async closeParticipant(
    accessToken: string,
    operationId: string,
    participantId: string,
    request: CloseOperationParticipantRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<OperationParticipantResponse | null> {
    return backendApiClient.request<OperationParticipantResponse>({
      method: "PATCH",
      path: `/api/operations/${operationId}/participants/${participantId}/close`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const operationParticipantService =
  new OperationParticipantService();
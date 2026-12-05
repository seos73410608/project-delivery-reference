
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type {
  BackendApiAuthContext,
  BackendApiBinaryResponse,
} from "../../common/backend/backend-api.types.js";

import type {
  EvidenceCreateRequest,
  EvidenceUpdateRequest,
  EvidenceSearchQuery,
  EvidenceVerificationRequest,
  EvidenceResponse,
  EvidencePageResponse,
  EvidenceVersionCreateRequest,
  EvidenceVersionDeleteRequest,
  EvidenceVersionResponse,
  EvidenceVerificationHistoryResponse,
  EvidenceRequirementCreateRequest,
  EvidenceRequirementUpdateRequest,
  EvidenceRequirementSearchQuery,
  EvidenceRequirementResponse,
  EvidenceRequirementPageResponse,
  InspectionCreateRequest,
  InspectionUpdateRequest,
  InspectionStatusUpdateRequest,
  InspectionResponse,
  InspectionItemCreateRequest,
  InspectionItemUpdateRequest,
  InspectionItemResultUpdateRequest,
  InspectionItemResponse,
  CreateEvidenceOcrJobRequest,
  EvidenceOcrJobResponse,
  RuntimeOcrUploadResponse,
  RuntimeOcrJobRequest,
  RuntimeOcrJobResponse,
  RuntimeOcrJobStatusResponse,
  RuntimeOcrResultResponse,
  RuntimeOutputFileResponse,
  RuntimePmisFileResponse,
} from "../types/evidence.types.js";

export class EvidenceService {
  // ---------------------------------------------------------------------------
  // Evidence
  // ---------------------------------------------------------------------------

  async getById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceResponse | null> {
    return backendApiClient.request<EvidenceResponse>({
      method: "GET",
      path: `/api/evidence/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getByProjectAndWbs(
    accessToken: string,
    projectId: number,
    wbsId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceResponse[] | null> {
    return backendApiClient.request<EvidenceResponse[]>({
      method: "GET",
      path: `/api/projects/${projectId}/wbs/${wbsId}/evidence`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async search(
    accessToken: string,
    query: EvidenceSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidencePageResponse | null> {
    return backendApiClient.request<EvidencePageResponse>({
      method: "GET",
      path: "/api/evidence",
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async create(
    accessToken: string,
    requirementId: number,
    request: EvidenceCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceResponse | null> {
    return backendApiClient.request<EvidenceResponse>({
      method: "POST",
      path: `/api/evidence-requirements/${requirementId}/evidence`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async update(
    accessToken: string,
    id: number,
    request: EvidenceUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceResponse | null> {
    return backendApiClient.request<EvidenceResponse>({
      method: "PUT",
      path: `/api/evidence/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async delete(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<void> {
    await backendApiClient.request<unknown>({
      method: "DELETE",
      path: `/api/evidence/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async verify(
    accessToken: string,
    id: number,
    request: EvidenceVerificationRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceResponse | null> {
    return backendApiClient.request<EvidenceResponse>({
      method: "PATCH",
      path: `/api/evidence/${id}/verification`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  // ---------------------------------------------------------------------------
  // Evidence Version
  // ---------------------------------------------------------------------------

  async createVersion(
    accessToken: string,
    id: number,
    request: EvidenceVersionCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceVersionResponse | null> {
    return backendApiClient.request<EvidenceVersionResponse>({
      method: "POST",
      path: `/api/evidence/${id}/versions`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async uploadVersion(
    accessToken: string,
    id: number,
    formData: FormData,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceVersionResponse | null> {
    return backendApiClient.requestMultipart<EvidenceVersionResponse>({
      method: "POST",
      path: `/api/evidence/${id}/versions/upload`,
      accessToken,
      body: formData,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getVersions(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceVersionResponse[] | null> {
    return backendApiClient.request<EvidenceVersionResponse[]>({
      method: "GET",
      path: `/api/evidence/${id}/versions`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getVersion(
    accessToken: string,
    id: number,
    versionNumber: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceVersionResponse | null> {
    return backendApiClient.request<EvidenceVersionResponse>({
      method: "GET",
      path: `/api/evidence/${id}/versions/${versionNumber}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getVersionFileMetadata(
    accessToken: string,
    id: number,
    versionNumber: number,
    authContext?: BackendApiAuthContext,
  ): Promise<RuntimePmisFileResponse | null> {
    return backendApiClient.request<RuntimePmisFileResponse>({
      method: "GET",
      path: `/api/evidence/${id}/versions/${versionNumber}/file/metadata`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async downloadVersionFile(
    accessToken: string,
    id: number,
    versionNumber: number,
    authContext?: BackendApiAuthContext,
  ): Promise<BackendApiBinaryResponse | null> {
    return backendApiClient.requestBinary({
      method: "GET",
      path: `/api/evidence/${id}/versions/${versionNumber}/file`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getVerificationHistory(
    accessToken: string,
    id: number,
    versionNumber: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceVerificationHistoryResponse[] | null> {
    return backendApiClient.request<EvidenceVerificationHistoryResponse[]>({
      method: "GET",
      path: `/api/evidence/${id}/versions/${versionNumber}/verification-history`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async deleteVersion(
    accessToken: string,
    id: number,
    versionNumber: number,
    request: EvidenceVersionDeleteRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<void> {
    await backendApiClient.request<unknown>({
      method: "DELETE",
      path: `/api/evidence/${id}/versions/${versionNumber}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async verifyVersion(
    accessToken: string,
    id: number,
    versionNumber: number,
    request: EvidenceVerificationRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceVersionResponse | null> {
    return backendApiClient.request<EvidenceVersionResponse>({
      method: "PATCH",
      path: `/api/evidence/${id}/versions/${versionNumber}/verification`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  // ---------------------------------------------------------------------------
  // Evidence Requirement
  // ---------------------------------------------------------------------------

  async getRequirementsByProjectId(
    accessToken: string,
    projectId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceRequirementResponse[] | null> {
    return backendApiClient.request<EvidenceRequirementResponse[]>({
      method: "GET",
      path: `/api/projects/${projectId}/evidence-requirements`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getRequirementById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceRequirementResponse | null> {
    return backendApiClient.request<EvidenceRequirementResponse>({
      method: "GET",
      path: `/api/evidence-requirements/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async searchRequirements(
    accessToken: string,
    query: EvidenceRequirementSearchQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceRequirementPageResponse | null> {
    return backendApiClient.request<EvidenceRequirementPageResponse>({
      method: "GET",
      path: "/api/evidence-requirements",
      accessToken,
      query: { ...query },
      ...(authContext ? { authContext } : {}),
    });
  }

  async createRequirement(
    accessToken: string,
    projectId: number,
    request: EvidenceRequirementCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceRequirementResponse | null> {
    return backendApiClient.request<EvidenceRequirementResponse>({
      method: "POST",
      path: `/api/projects/${projectId}/evidence-requirements`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateRequirement(
    accessToken: string,
    id: number,
    request: EvidenceRequirementUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceRequirementResponse | null> {
    return backendApiClient.request<EvidenceRequirementResponse>({
      method: "PUT",
      path: `/api/evidence-requirements/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async deleteRequirement(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<void> {
    await backendApiClient.request<unknown>({
      method: "DELETE",
      path: `/api/evidence-requirements/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  // ---------------------------------------------------------------------------
  // Inspection
  // ---------------------------------------------------------------------------

  async getInspectionsByProjectId(
    accessToken: string,
    projectId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionResponse[] | null> {
    return backendApiClient.request<InspectionResponse[]>({
      method: "GET",
      path: `/api/projects/${projectId}/inspections`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getInspectionsByStatus(
    accessToken: string,
    projectId: number,
    status: string,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionResponse[] | null> {
    return backendApiClient.request<InspectionResponse[]>({
      method: "GET",
      path: `/api/projects/${projectId}/inspections/status/${status}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getInspectionById(
    accessToken: string,
    id: number,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionResponse | null> {
    return backendApiClient.request<InspectionResponse>({
      method: "GET",
      path: `/api/inspections/${id}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async createInspection(
    accessToken: string,
    projectId: number,
    request: InspectionCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionResponse | null> {
    return backendApiClient.request<InspectionResponse>({
      method: "POST",
      path: `/api/projects/${projectId}/inspections`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateInspection(
    accessToken: string,
    id: number,
    request: InspectionUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionResponse | null> {
    return backendApiClient.request<InspectionResponse>({
      method: "PUT",
      path: `/api/inspections/${id}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateInspectionStatus(
    accessToken: string,
    id: number,
    request: InspectionStatusUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionResponse | null> {
    return backendApiClient.request<InspectionResponse>({
      method: "PATCH",
      path: `/api/inspections/${id}/status`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  // ---------------------------------------------------------------------------
  // Inspection Item
  // ---------------------------------------------------------------------------

  async getInspectionItems(
    accessToken: string,
    inspectionId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionItemResponse[] | null> {
    return backendApiClient.request<InspectionItemResponse[]>({
      method: "GET",
      path: `/api/inspections/${inspectionId}/items`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getInspectionItemById(
    accessToken: string,
    itemId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionItemResponse | null> {
    return backendApiClient.request<InspectionItemResponse>({
      method: "GET",
      path: `/api/inspection-items/${itemId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async createInspectionItem(
    accessToken: string,
    inspectionId: number,
    request: InspectionItemCreateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionItemResponse | null> {
    return backendApiClient.request<InspectionItemResponse>({
      method: "POST",
      path: `/api/inspections/${inspectionId}/items`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateInspectionItem(
    accessToken: string,
    itemId: number,
    request: InspectionItemUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionItemResponse | null> {
    return backendApiClient.request<InspectionItemResponse>({
      method: "PUT",
      path: `/api/inspection-items/${itemId}`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async updateInspectionItemResult(
    accessToken: string,
    itemId: number,
    request: InspectionItemResultUpdateRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<InspectionItemResponse | null> {
    return backendApiClient.request<InspectionItemResponse>({
      method: "PATCH",
      path: `/api/inspection-items/${itemId}/result`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  // ---------------------------------------------------------------------------
  // Evidence OCR
  // ---------------------------------------------------------------------------

  async createEvidenceOcrJob(
    accessToken: string,
    evidenceId: number,
    request: CreateEvidenceOcrJobRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceOcrJobResponse | null> {
    return backendApiClient.requestDirect<EvidenceOcrJobResponse>({
      method: "POST",
      path: `/api/evidences/${evidenceId}/ocr-jobs`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getEvidenceOcrJobs(
    accessToken: string,
    evidenceId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceOcrJobResponse[] | null> {
    return backendApiClient.requestDirect<EvidenceOcrJobResponse[]>({
      method: "GET",
      path: `/api/evidences/${evidenceId}/ocr-jobs`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getEvidenceOcrJobById(
    accessToken: string,
    ocrJobId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceOcrJobResponse | null> {
    return backendApiClient.requestDirect<EvidenceOcrJobResponse>({
      method: "GET",
      path: `/api/evidence-ocr-jobs/${ocrJobId}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async refreshEvidenceOcrJob(
    accessToken: string,
    ocrJobId: number,
    authContext?: BackendApiAuthContext,
  ): Promise<EvidenceOcrJobResponse | null> {
    return backendApiClient.requestDirect<EvidenceOcrJobResponse>({
      method: "POST",
      path: `/api/evidence-ocr-jobs/${ocrJobId}/refresh`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  // ---------------------------------------------------------------------------
  // Runtime files and OCR
  // ---------------------------------------------------------------------------

  async getRuntimeExecutionFiles(
    accessToken: string,
    executionUuid: string,
    authContext?: BackendApiAuthContext,
  ): Promise<RuntimeOutputFileResponse[] | null> {
    return backendApiClient.request<RuntimeOutputFileResponse[]>({
      method: "GET",
      path: `/api/runtime/executions/${encodeURIComponent(executionUuid)}/files`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getRuntimeFile(
    accessToken: string,
    fileId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<RuntimeOutputFileResponse | null> {
    return backendApiClient.request<RuntimeOutputFileResponse>({
      method: "GET",
      path: `/api/runtime/files/${encodeURIComponent(fileId)}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async downloadRuntimeFileContent(
    accessToken: string,
    fileId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<BackendApiBinaryResponse | null> {
    return backendApiClient.requestBinary({
      method: "GET",
      path: `/api/runtime/files/${encodeURIComponent(fileId)}/content`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async uploadRuntimeOcrFile(
    accessToken: string,
    formData: FormData,
    authContext?: BackendApiAuthContext,
  ): Promise<RuntimeOcrUploadResponse | null> {
    return backendApiClient.requestMultipart<RuntimeOcrUploadResponse>({
      method: "POST",
      path: "/api/runtime/ocr/uploads",
      accessToken,
      body: formData,
      ...(authContext ? { authContext } : {}),
    });
  }

  async createRuntimeOcrJob(
    accessToken: string,
    request: RuntimeOcrJobRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<RuntimeOcrJobResponse | null> {
    return backendApiClient.request<RuntimeOcrJobResponse>({
      method: "POST",
      path: "/api/runtime/ocr/jobs",
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getRuntimeOcrJobStatus(
    accessToken: string,
    ocrRequestId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<RuntimeOcrJobStatusResponse | null> {
    return backendApiClient.request<RuntimeOcrJobStatusResponse>({
      method: "GET",
      path: `/api/runtime/ocr/jobs/${encodeURIComponent(ocrRequestId)}`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }

  async getRuntimeOcrResult(
    accessToken: string,
    ocrRequestId: string,
    authContext?: BackendApiAuthContext,
  ): Promise<RuntimeOcrResultResponse | null> {
    return backendApiClient.request<RuntimeOcrResultResponse>({
      method: "GET",
      path: `/api/runtime/ocr/jobs/${encodeURIComponent(ocrRequestId)}/result`,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const evidenceService = new EvidenceService();

export type EvidenceType =
  | "DOCUMENT"
  | "IMAGE"
  | "SCREENSHOT"
  | "LOG"
  | "CONFIGURATION"
  | "REPORT"
  | "TEST_RESULT"
  | "OTHER";

export type VerificationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export type RequirementType =
  | "INSTALLATION"
  | "CONFIGURATION"
  | "ACCOUNT"
  | "TEST"
  | "MIGRATION"
  | "INSPECTION"
  | "REPORT"
  | "OPERATION"
  | "SECURITY"
  | "OTHER";

export type RequirementStatus =
  | "PENDING"
  | "PRESENT"
  | "MISSING"
  | "NOT_REQUIRED";

export type InspectionStatus =
  | "PLANNED"
  | "IN_PROGRESS"
  | "PASSED"
  | "FAILED"
  | "CLOSED";

export type InspectionItemResult =
  | "PENDING"
  | "PASSED"
  | "FAILED"
  | "NOT_APPLICABLE";

export type EvidenceOcrStatus =
  | "PENDING"
  | "RUNNING"
  | "SUCCEEDED"
  | "FAILED";

export type SortDirection = "ASC" | "DESC";

/* ------------------------------------------------------------------
 * Evidence
 * ------------------------------------------------------------------ */

export interface EvidenceCreateRequest {
  wbsId?: number | null;
  evidenceType: EvidenceType;
  title: string;
  description?: string | null;
  fileName?: string | null;
  filePath?: string | null;
  sourceFileId?: string | null;
  executionUuid?: string | null;
  sourceJobId?: string | null;
  submittedAt?: string | null;
}

export interface EvidenceUpdateRequest {
  wbsId?: number | null;
}

export interface EvidenceSearchQuery {
  projectId?: number;
  requirementId?: number;
  wbsId?: number;
  keyword?: string;
  evidenceType?: EvidenceType;
  verificationStatus?: VerificationStatus;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: SortDirection;
}

export interface EvidenceVerificationRequest {
  status: VerificationStatus;
  remark?: string | null;
}

export interface EvidenceResponse {
  id: number;
  projectId: number;
  requirementId: number | null;
  wbsId: number | null;
  evidenceKey: string;
  evidenceType: EvidenceType;
  title: string;
  description: string | null;
  fileName: string | null;
  filePath: string | null;
  sourceFileId: string | null;
  executionUuid: string | null;
  sourceJobId: string | null;
  submittedById: number | null;
  submittedByName: string | null;
  submittedAt: string | null;
  verificationStatus: VerificationStatus;
  verifiedById: number | null;
  verifiedByName: string | null;
  verifiedAt: string | null;
  verificationRemark: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EvidencePageResponse {
  totalElements: number;
  totalPages: number;
  size: number;
  content: EvidenceResponse[];
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface EvidenceVersionCreateRequest {
  evidenceType: EvidenceType;
  title: string;
  description?: string | null;
  fileName?: string | null;
  filePath?: string | null;
  sourceFileId?: string | null;
  executionUuid?: string | null;
  sourceJobId?: string | null;
}

export interface EvidenceVersionUploadQuery {
  evidenceType: EvidenceType;
  title: string;
  description?: string;
}

export interface EvidenceVersionDeleteRequest {
  reason: string;
}

export interface EvidenceVersionResponse {
  id: number;
  evidenceId: number;
  versionNumber: number;
  evidenceType: EvidenceType;
  title: string;
  description: string | null;
  fileName: string | null;
  filePath: string | null;
  sourceFileId: string | null;
  executionUuid: string | null;
  sourceJobId: string | null;
  submittedById: number | null;
  submittedAt: string | null;
  verificationStatus: VerificationStatus;
  verifiedById: number | null;
  verifiedAt: string | null;
  verificationRemark: string | null;
}

export interface EvidenceVerificationHistoryResponse {
  id: number;
  evidenceId: number;
  versionNumber: number;
  verificationStatus: VerificationStatus;
  verifiedById: number | null;
  verifiedAt: string | null;
  remark: string | null;
}

/* ------------------------------------------------------------------
 * Evidence Requirement
 * ------------------------------------------------------------------ */

export interface EvidenceRequirementCreateRequest {
  title: string;
  description?: string | null;
  requirementType: RequirementType;
  required: boolean;
  dueDate?: string | null;
  wbsId?: number | null;
  sortOrder: number;
}

export interface EvidenceRequirementUpdateRequest {
  wbsId?: number | null;
  title: string;
  description?: string | null;
  requirementType: RequirementType;
  required: boolean;
  dueDate?: string | null;
  sortOrder: number;
}

export interface EvidenceRequirementSearchQuery {
  projectId?: number;
  wbsId?: number;
  keyword?: string;
  requirementType?: RequirementType;
  required?: boolean;
  status?: RequirementStatus;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: SortDirection;
}

export interface EvidenceRequirementResponse {
  id: number;
  projectId: number;
  wbsId: number | null;
  requirementKey: string;
  title: string;
  description: string | null;
  requirementType: RequirementType;
  required: boolean;
  dueDate: string | null;
  status: RequirementStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceRequirementPageResponse {
  totalElements: number;
  totalPages: number;
  size: number;
  content: EvidenceRequirementResponse[];
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

/* ------------------------------------------------------------------
 * Inspection
 * ------------------------------------------------------------------ */

export interface InspectionCreateRequest {
  title: string;
  description?: string | null;
  inspectionDate?: string | null;
  inspectorName?: string | null;
  resultRemark?: string | null;
}

export interface InspectionUpdateRequest {
  title: string;
  description?: string | null;
  inspectionDate?: string | null;
  inspectorName?: string | null;
  resultRemark?: string | null;
}

export interface InspectionStatusUpdateRequest {
  status: InspectionStatus;
  resultRemark?: string | null;
}

export interface InspectionResponse {
  id: number;
  projectId: number;
  title: string;
  description: string | null;
  inspectionDate: string | null;
  startedAt: string | null;
  completedAt: string | null;
  status: InspectionStatus;
  inspectorName: string | null;
  resultRemark: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InspectionItemCreateRequest {
  requirementId: number;
  evidenceId?: number | null;
  remark?: string | null;
  sortOrder: number;
}

export interface InspectionItemUpdateRequest {
  requirementId: number;
  evidenceId?: number | null;
  remark?: string | null;
  sortOrder: number;
}

export interface InspectionItemResultUpdateRequest {
  result: InspectionItemResult;
  remark?: string | null;
}

export interface InspectionItemResponse {
  id: number;
  inspectionId: number;
  requirementId: number;
  requirementKey: string;
  requirementTitle: string;
  evidenceId: number | null;
  evidenceKey: string | null;
  evidenceTitle: string | null;
  result: InspectionItemResult;
  remark: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

/* ------------------------------------------------------------------
 * Evidence OCR
 * ------------------------------------------------------------------ */

export interface CreateEvidenceOcrJobRequest {
  inputFileId: string;
}

export interface EvidenceOcrJobResponse {
  id: number;
  evidenceId: number;
  pmisRequestId: string;
  ocrRequestId: string | null;
  inputFileId: string;
  status: EvidenceOcrStatus;
  recognizedText: string | null;
  engineName: string | null;
  engineVersion: string | null;
  warnings: string[] | null;
  errorDetail: string | null;
  requestedAt: string;
  startedAt: string | null;
  finishedAt: string | null;
}

/* ------------------------------------------------------------------
 * Runtime
 * ------------------------------------------------------------------ */

export interface RuntimeOcrUploadResponse {
  fileId: string;
  fileName: string;
  mediaType: string;
  sizeBytes: number;
  status: string;
  createdAt: string;
}

export interface RuntimeOcrJobRequest {
  pmisRequestId: string;
  fileId: string;
}

export interface RuntimeOcrJobResponse {
  ocrRequestId: string;
  pmisRequestId: string;
  fileId: string;
  status: string;
  accepted: boolean;
  createdAt: string;
  statusUrl: string;
  resultUrl: string;
}

export interface RuntimeOcrJobStatusResponse {
  ocrRequestId: string;
  pmisRequestId: string;
  fileId: string;
  status: string;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
}

export interface RuntimeOcrResultResponse {
  ocrRequestId: string;
  pmisRequestId: string;
  fileId: string;
  status: string;
  text: string | null;
  engine: {
    name: string;
    version: string;
  } | null;
  warnings: string[] | null;
  createdAt: string;
}

export interface RuntimeOutputFileResponse {
  fileId: string;
  jobId: string;
  executionUuid: string;
  vendorName: string | null;
  fileType: string | null;
  createdAt: string;
}

export interface RuntimePmisFileResponse {
  fileId: string;
  originalFilename: string;
  contentType: string;
  fileSize: number;
  sha256: string;
  createdAt: string;
}
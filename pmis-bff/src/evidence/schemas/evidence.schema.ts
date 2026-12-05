
import type {
  EvidenceType,
  VerificationStatus,
  RequirementType,
  RequirementStatus,
  InspectionStatus,
  InspectionItemResult,
  EvidenceOcrStatus,
  SortDirection,
} from "../types/evidence.types.js";

const evidenceTypes: EvidenceType[] = [
  "DOCUMENT",
  "IMAGE",
  "SCREENSHOT",
  "LOG",
  "CONFIGURATION",
  "REPORT",
  "TEST_RESULT",
  "OTHER",
];

const verificationStatuses: VerificationStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
];

const requirementTypes: RequirementType[] = [
  "INSTALLATION",
  "CONFIGURATION",
  "ACCOUNT",
  "TEST",
  "MIGRATION",
  "INSPECTION",
  "REPORT",
  "OPERATION",
  "SECURITY",
  "OTHER",
];

const requirementStatuses: RequirementStatus[] = [
  "PENDING",
  "PRESENT",
  "MISSING",
  "NOT_REQUIRED",
];

const inspectionStatuses: InspectionStatus[] = [
  "PLANNED",
  "IN_PROGRESS",
  "PASSED",
  "FAILED",
  "CLOSED",
];

const inspectionItemResults: InspectionItemResult[] = [
  "PENDING",
  "PASSED",
  "FAILED",
  "NOT_APPLICABLE",
];

const ocrStatuses: EvidenceOcrStatus[] = [
  "PENDING",
  "RUNNING",
  "SUCCEEDED",
  "FAILED",
];

const sortDirections: SortDirection[] = [
  "ASC",
  "DESC",
];

const positiveId = {
  type: "integer",
  minimum: 1,
} as const;

const nullableId = {
  anyOf: [
    { type: "integer", minimum: 1 },
    { type: "null" },
  ],
} as const;

const nullableDate = {
  anyOf: [
    { type: "string", format: "date" },
    { type: "null" },
  ],
} as const;

const nullableDateTime = {
  anyOf: [
    { type: "string", format: "date-time" },
    { type: "null" },
  ],
} as const;

const nullableText = {
  anyOf: [
    { type: "string" },
    { type: "null" },
  ],
} as const;

const nullableString = {
  anyOf: [
    { type: "string" },
    { type: "null" },
  ],
} as const;

const paginationProperties = {
  page: {
    type: "integer",
    minimum: 0,
    default: 0,
  },
  size: {
    type: "integer",
    minimum: 1,
    maximum: 100,
    default: 20,
  },
  direction: {
    type: "string",
    enum: sortDirections,
  },
};

export const idParamsSchema = {
  type: "object",
  required: ["id"],
  additionalProperties: false,
  properties: {
    id: positiveId,
  },
} as const;

export const projectIdParamsSchema = {
  type: "object",
  required: ["projectId"],
  additionalProperties: false,
  properties: {
    projectId: positiveId,
  },
} as const;

export const requirementIdParamsSchema = {
  type: "object",
  required: ["requirementId"],
  additionalProperties: false,
  properties: {
    requirementId: positiveId,
  },
} as const;

export const inspectionIdParamsSchema = {
  type: "object",
  required: ["inspectionId"],
  additionalProperties: false,
  properties: {
    inspectionId: positiveId,
  },
} as const;

export const inspectionItemIdParamsSchema = {
  type: "object",
  required: ["itemId"],
  additionalProperties: false,
  properties: {
    itemId: positiveId,
  },
} as const;

export const evidenceVersionParamsSchema = {
  type: "object",
  required: ["id", "versionNumber"],
  additionalProperties: false,
  properties: {
    id: positiveId,
    versionNumber: {
      type: "integer",
      minimum: 1,
    },
  },
} as const;

export const ocrJobIdParamsSchema = {
  type: "object",
  required: ["ocrJobId"],
  additionalProperties: false,
  properties: {
    ocrJobId: positiveId,
  },
} as const;

export const evidenceCreateBodySchema = {
  type: "object",
  required: [
    "evidenceType",
    "title",
  ],
  additionalProperties: false,
  properties: {
    wbsId: nullableId,
    evidenceType: {
      type: "string",
      enum: evidenceTypes,
    },
    title: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    description: nullableText,
    fileName: {
      type: "string",
      maxLength: 255,
    },
    filePath: {
      type: "string",
      maxLength: 1000,
    },
    sourceFileId: {
      type: "string",
      maxLength: 64,
    },
    executionUuid: {
      type: "string",
      maxLength: 64,
    },
    sourceJobId: {
      type: "string",
      maxLength: 64,
    },
    submittedAt: {
      type: "string",
      format: "date-time",
    },
  },
} as const;

export const evidenceUpdateBodySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    wbsId: nullableId,
  },
} as const;

export const evidenceSearchQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    projectId: positiveId,
    requirementId: positiveId,
    wbsId: positiveId,
    keyword: {
      type: "string",
    },
    evidenceType: {
      type: "string",
      enum: evidenceTypes,
    },
    verificationStatus: {
      type: "string",
      enum: verificationStatuses,
    },
    ...paginationProperties,
    sortBy: {
      type: "string",
    },
  },
} as const;

export const evidenceVerificationBodySchema = {
  type: "object",
  required: ["status"],
  additionalProperties: false,
  properties: {
    status: {
      type: "string",
      enum: verificationStatuses,
    },
    remark: nullableText,
  },
} as const;

export const evidenceVersionCreateBodySchema = {
  type: "object",
  required: [
    "evidenceType",
    "title",
  ],
  additionalProperties: false,
  properties: {
    evidenceType: {
      type: "string",
      enum: evidenceTypes,
    },
    title: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    description: nullableText,
    fileName: {
      type: "string",
      maxLength: 255,
    },
    filePath: {
      type: "string",
      maxLength: 1000,
    },
    sourceFileId: {
      type: "string",
      maxLength: 64,
    },
    executionUuid: {
      type: "string",
      maxLength: 64,
    },
    sourceJobId: {
      type: "string",
      maxLength: 64,
    },
  },
} as const;

export const evidenceVersionUploadQuerySchema = {
  type: "object",
  required: [
    "evidenceType",
    "title",
  ],
  additionalProperties: false,
  properties: {
    evidenceType: {
      type: "string",
      enum: evidenceTypes,
    },
    title: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    description: {
      type: "string",
    },
  },
} as const;

export const evidenceVersionDeleteBodySchema = {
  type: "object",
  required: ["reason"],
  additionalProperties: false,
  properties: {
    reason: {
      type: "string",
      minLength: 1,
      maxLength: 1000,
    },
  },
} as const;

export const evidenceRequirementCreateBodySchema = {
  type: "object",
  required: [
    "title",
    "requirementType",
    "required",
    "sortOrder",
  ],
  additionalProperties: false,
  properties: {
    title: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    description: nullableText,
    requirementType: {
      type: "string",
      enum: requirementTypes,
    },
    required: {
      type: "boolean",
    },
    dueDate: nullableDate,
    wbsId: nullableId,
    sortOrder: {
      type: "integer",
    },
  },
} as const;

export const evidenceRequirementUpdateBodySchema = {
  type: "object",
  required: [
    "title",
    "requirementType",
    "required",
    "sortOrder",
  ],
  additionalProperties: false,
  properties: {
    title: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    description: nullableText,
    requirementType: {
      type: "string",
      enum: requirementTypes,
    },
    required: {
      type: "boolean",
    },
    dueDate: nullableDate,
    wbsId: nullableId,
    sortOrder: {
      type: "integer",
    },
  },
} as const;

export const evidenceRequirementSearchQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    projectId: positiveId,
    wbsId: positiveId,
    keyword: {
      type: "string",
    },
    requirementType: {
      type: "string",
      enum: requirementTypes,
    },
    required: {
      type: "boolean",
    },
    status: {
      type: "string",
      enum: requirementStatuses,
    },
    ...paginationProperties,
    sortBy: {
      type: "string",
    },
  },
} as const;

export const inspectionCreateBodySchema = {
  type: "object",
  required: ["title"],
  additionalProperties: false,
  properties: {
    title: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    description: nullableText,
    inspectionDate: nullableDate,
    inspectorName: {
      type: "string",
      maxLength: 100,
    },
    resultRemark: nullableText,
  },
} as const;

export const inspectionUpdateBodySchema = {
  type: "object",
  required: ["title"],
  additionalProperties: false,
  properties: {
    title: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    description: nullableText,
    inspectionDate: nullableDate,
    inspectorName: {
      type: "string",
      maxLength: 100,
    },
    resultRemark: nullableText,
  },
} as const;

export const inspectionStatusUpdateBodySchema = {
  type: "object",
  required: ["status"],
  additionalProperties: false,
  properties: {
    status: {
      type: "string",
      enum: inspectionStatuses,
    },
    resultRemark: nullableText,
  },
} as const;

export const inspectionSearchStatusParamsSchema = {
  type: "object",
  required: [
    "projectId",
    "status",
  ],
  additionalProperties: false,
  properties: {
    projectId: positiveId,
    status: {
      type: "string",
      enum: inspectionStatuses,
    },
  },
} as const;

export const inspectionItemCreateBodySchema = {
  type: "object",
  required: [
    "requirementId",
    "sortOrder",
  ],
  additionalProperties: false,
  properties: {
    requirementId: positiveId,
    evidenceId: nullableId,
    remark: nullableText,
    sortOrder: {
      type: "integer",
    },
  },
} as const;

export const inspectionItemUpdateBodySchema = {
  type: "object",
  required: [
    "requirementId",
    "sortOrder",
  ],
  additionalProperties: false,
  properties: {
    requirementId: positiveId,
    evidenceId: nullableId,
    remark: nullableText,
    sortOrder: {
      type: "integer",
    },
  },
} as const;

export const inspectionItemResultUpdateBodySchema = {
  type: "object",
  required: ["result"],
  additionalProperties: false,
  properties: {
    result: {
      type: "string",
      enum: inspectionItemResults,
    },
    remark: nullableText,
  },
} as const;

export const createEvidenceOcrJobBodySchema = {
  type: "object",
  required: ["inputFileId"],
  additionalProperties: false,
  properties: {
    inputFileId: {
      type: "string",
      minLength: 1,
    },
  },
} as const;

export const runtimeOcrJobCreateBodySchema = {
  type: "object",
  required: [
    "pmisRequestId",
    "fileId",
  ],
  additionalProperties: false,
  properties: {
    pmisRequestId: {
      type: "string",
      minLength: 1,
    },
    fileId: {
      type: "string",
      minLength: 1,
    },
  },
} as const;


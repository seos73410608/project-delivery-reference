
import type {
  ChangeImpactLevel,
  ChangePriority,
  ChangeStatus,
  ChangeType,
} from "../types/change.types.js";

const changeStatuses: ChangeStatus[] = [
  "REQUESTED",
  "ANALYZING",
  "PENDING_APPROVAL",
  "APPROVED",
  "REJECTED",
  "IMPLEMENTING",
  "VERIFIED",
  "CLOSED",
  "CANCELLED",
];

const changePriorities: ChangePriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const changeTypes: ChangeType[] = [
  "SCOPE",
  "SCHEDULE",
  "COST",
  "QUALITY",
  "TECHNICAL",
  "INFRASTRUCTURE",
  "SECURITY",
  "DATA",
  "INTERFACE",
  "OPERATION",
  "REQUIREMENT",
  "OTHER",
];

const changeImpactLevels: ChangeImpactLevel[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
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

const nullableText = {
  anyOf: [
    { type: "string" },
    { type: "null" },
  ],
} as const;

export const changeIdParamsSchema = {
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

const changeBodyProperties = {
  title: {
    type: "string",
    minLength: 1,
    maxLength: 200,
  },
  description: nullableText,
  priority: {
    type: "string",
    enum: changePriorities,
  },
  changeType: {
    type: "string",
    enum: changeTypes,
  },
  impactLevel: {
    type: "string",
    enum: changeImpactLevels,
  },
  requesterId: nullableId,
  assigneeId: nullableId,
  identifiedDate: nullableDate,
  requestedDate: nullableDate,
  dueDate: nullableDate,
  impactAnalysis: nullableText,
  implementationPlan: nullableText,
};

export const changeCreateBodySchema = {
  type: "object",
  required: [
    "title",
    "priority",
    "changeType",
    "impactLevel",
  ],
  additionalProperties: false,
  properties: changeBodyProperties,
} as const;

export const changeUpdateBodySchema = {
  type: "object",
  required: [
    "title",
    "priority",
    "changeType",
    "impactLevel",
  ],
  additionalProperties: false,
  properties: {
    ...changeBodyProperties,
    sortOrder: {
      anyOf: [
        { type: "integer" },
        { type: "null" },
      ],
    },
  },
} as const;

export const changeStatusUpdateBodySchema = {
  type: "object",
  required: ["status"],
  additionalProperties: false,
  properties: {
    status: {
      type: "string",
      enum: changeStatuses,
    },
  },
} as const;

export const changeApprovalBodySchema = {
  type: "object",
  required: ["approved"],
  additionalProperties: false,
  properties: {
    approved: {
      type: "boolean",
    },
    approvalComment: nullableText,
  },
} as const;

export const changeSearchQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    projectId: positiveId,
    keyword: {
      type: "string",
    },
    status: {
      type: "string",
      enum: changeStatuses,
    },
    priority: {
      type: "string",
      enum: changePriorities,
    },
    changeType: {
      type: "string",
      enum: changeTypes,
    },
    impactLevel: {
      type: "string",
      enum: changeImpactLevels,
    },
    requesterId: positiveId,
    assigneeId: positiveId,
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
    sortBy: {
      type: "string",
    },
    direction: {
      type: "string",
      enum: ["ASC", "DESC"],
    },
  },
} as const;

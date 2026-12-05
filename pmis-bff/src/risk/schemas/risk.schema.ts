
import type {
  RiskImpact,
  RiskPriority,
  RiskProbability,
  RiskStatus,
} from "../types/risk.types.js";

const riskStatuses: RiskStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "MITIGATED",
  "CLOSED",
  "ACCEPTED",
  "CANCELLED",
];

const riskPriorities: RiskPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const riskProbabilities: RiskProbability[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
];

const riskImpacts: RiskImpact[] = [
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

export const riskIdParamsSchema = {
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

const riskBodyProperties = {
  title: {
    type: "string",
    minLength: 1,
    maxLength: 200,
  },
  description: nullableText,
  priority: {
    type: "string",
    enum: riskPriorities,
  },
  probability: {
    type: "string",
    enum: riskProbabilities,
  },
  impact: {
    type: "string",
    enum: riskImpacts,
  },
  assigneeId: nullableId,
  identifiedDate: nullableDate,
  dueDate: nullableDate,
  responsePlan: nullableText,
  sortOrder: {
    anyOf: [
      { type: "integer" },
      { type: "null" },
    ],
  },
};

export const riskCreateBodySchema = {
  type: "object",
  required: [
    "title",
    "priority",
    "probability",
    "impact",
  ],
  additionalProperties: false,
  properties: {
    ...riskBodyProperties,
    reporterId: nullableId,
  },
} as const;

export const riskUpdateBodySchema = {
  type: "object",
  required: [
    "title",
    "priority",
    "probability",
    "impact",
  ],
  additionalProperties: false,
  properties: riskBodyProperties,
} as const;

export const riskStatusUpdateBodySchema = {
  type: "object",
  required: ["status"],
  additionalProperties: false,
  properties: {
    status: {
      type: "string",
      enum: riskStatuses,
    },
  },
} as const;

export const riskSearchQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    projectId: positiveId,
    keyword: {
      type: "string",
    },
    status: {
      type: "string",
      enum: riskStatuses,
    },
    priority: {
      type: "string",
      enum: riskPriorities,
    },
    probability: {
      type: "string",
      enum: riskProbabilities,
    },
    impact: {
      type: "string",
      enum: riskImpacts,
    },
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

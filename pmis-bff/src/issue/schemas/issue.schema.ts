import type {
  IssuePriority,
  IssueStatus,
} from "../types/issue.types.js";

const issueStatuses: IssueStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "ON_HOLD",
  "CANCELLED",
];

const issuePriorities: IssuePriority[] = [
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

const nullableDescription = {
  anyOf: [
    { type: "string" },
    { type: "null" },
  ],
} as const;

export const issueIdParamsSchema = {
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

const issueBodyProperties = {
  title: {
    type: "string",
    minLength: 1,
    maxLength: 200,
  },
  description: nullableDescription,
  status: {
    type: "string",
    enum: issueStatuses,
  },
  priority: {
    type: "string",
    enum: issuePriorities,
  },
  assigneeId: nullableId,
  occurredDate: nullableDate,
  dueDate: nullableDate,
  sortOrder: {
    type: "integer",
    minimum: 1,
  },
};

export const issueCreateBodySchema = {
  type: "object",
  required: [
    "title",
    "status",
    "priority",
    "sortOrder",
  ],
  additionalProperties: false,
  properties: issueBodyProperties,
} as const;

export const issueUpdateBodySchema = {
  type: "object",
  required: [
    "title",
    "status",
    "priority",
    "sortOrder",
  ],
  additionalProperties: false,
  properties: issueBodyProperties,
} as const;

export const issueStatusUpdateBodySchema = {
  type: "object",
  required: ["status"],
  additionalProperties: false,
  properties: {
    status: {
      type: "string",
      enum: issueStatuses,
    },
  },
} as const;

export const issueSearchQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    projectId: positiveId,
    keyword: {
      type: "string",
    },
    status: {
      type: "string",
      enum: issueStatuses,
    },
    priority: {
      type: "string",
      enum: issuePriorities,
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
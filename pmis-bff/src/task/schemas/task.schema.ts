import type {
  TaskPriority,
  TaskStatus,
} from "../types/task.types.js";

const taskStatuses: TaskStatus[] = [
  "PLANNED",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
];

const taskPriorities: TaskPriority[] = [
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

const nullableProgressRate = {
  anyOf: [
    { type: "integer", minimum: 0, maximum: 100 },
    { type: "null" },
  ],
} as const;

const nullableSortOrder = {
  anyOf: [
    { type: "integer" },
    { type: "null" },
  ],
} as const;

const nullableManDays = {
  anyOf: [
    {
      type: "number",
      exclusiveMinimum: 0,
      maximum: 99999999.99,
      multipleOf: 0.01,
    },
    { type: "null" },
  ],
} as const;

const nullableDescription = {
  anyOf: [
    { type: "string" },
    { type: "null" },
  ],
} as const;

const nullableStatus = {
  anyOf: [
    { type: "string", enum: taskStatuses },
    { type: "null" },
  ],
} as const;

const nullablePriority = {
  anyOf: [
    { type: "string", enum: taskPriorities },
    { type: "null" },
  ],
} as const;

export const taskIdParamsSchema = {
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

export const wbsIdParamsSchema = {
  type: "object",
  required: ["wbsId"],
  additionalProperties: false,
  properties: {
    wbsId: positiveId,
  },
} as const;

export const scheduleIdParamsSchema = {
  type: "object",
  required: ["scheduleId"],
  additionalProperties: false,
  properties: {
    scheduleId: positiveId,
  },
} as const;

export const assigneeIdParamsSchema = {
  type: "object",
  required: ["assigneeId"],
  additionalProperties: false,
  properties: {
    assigneeId: positiveId,
  },
} as const;

const taskCreateProperties = {
  wbsId: nullableId,
  scheduleId: nullableId,
  assigneeId: nullableId,
  taskName: {
    type: "string",
    minLength: 1,
    maxLength: 200,
  },
  description: nullableDescription,
  status: nullableStatus,
  progressRate: nullableProgressRate,
  priority: nullablePriority,
  startDate: nullableDate,
  endDate: nullableDate,
  sortOrder: nullableSortOrder,
  plannedManDays: nullableManDays,
};

export const taskCreateBodySchema = {
  type: "object",
  required: ["taskName"],
  additionalProperties: false,
  properties: taskCreateProperties,
} as const;

export const taskUpdateBodySchema = {
  type: "object",
  required: ["taskName", "priority"],
  additionalProperties: false,
  properties: {
    ...taskCreateProperties,
    priority: {
      type: "string",
      enum: taskPriorities,
    },
  },
} as const;

export const taskStatusChangeBodySchema = {
  type: "object",
  required: ["status"],
  additionalProperties: false,
  properties: {
    status: {
      type: "string",
      enum: taskStatuses,
    },
  },
} as const;

export const taskSearchQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    projectId: positiveId,
    wbsId: positiveId,
    scheduleId: positiveId,
    assigneeId: positiveId,
    keyword: { type: "string" },
    status: { type: "string", enum: taskStatuses },
    priority: { type: "string", enum: taskPriorities },
    startDate: { type: "string", format: "date" },
    endDate: { type: "string", format: "date" },
    sortBy: { type: "string" },
    direction: {
      type: "string",
      enum: ["ASC", "DESC"],
    },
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
  },
} as const;

export const taskPeriodQuerySchema = {
  type: "object",
  required: ["searchStart", "searchEnd"],
  additionalProperties: false,
  properties: {
    ...taskSearchQuerySchema.properties,
    searchStart: {
      type: "string",
      format: "date",
    },
    searchEnd: {
      type: "string",
      format: "date",
    },
  },
} as const;
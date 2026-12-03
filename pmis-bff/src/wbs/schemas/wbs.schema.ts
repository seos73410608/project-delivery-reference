import type { WbsStatus } from '../types/wbs.types.js';

export const WBS_STATUSES = [
  'PLANNED',
  'IN_PROGRESS',
  'COMPLETED',
  'ON_HOLD',
  'CANCELLED',
] as const satisfies readonly WbsStatus[];

const idPattern = '^[1-9][0-9]*$';

const idParam = {
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: {
    id: {
      type: 'string',
      pattern: idPattern,
    },
  },
} as const;

const projectIdParam = {
  type: 'object',
  required: ['projectId'],
  additionalProperties: false,
  properties: {
    projectId: {
      type: 'string',
      pattern: idPattern,
    },
  },
} as const;

const parentIdParam = {
  type: 'object',
  required: ['parentId'],
  additionalProperties: false,
  properties: {
    parentId: {
      type: 'string',
      pattern: idPattern,
    },
  },
} as const;

const createProperties = {
  parentId: {
    anyOf: [{ type: 'integer', minimum: 1 }, { type: 'null' }],
  },
  wbsCode: { type: 'string', minLength: 1, maxLength: 50 },
  wbsName: { type: 'string', minLength: 1, maxLength: 200 },
  description: {
    anyOf: [{ type: 'string', maxLength: 1000 }, { type: 'null' }],
  },
  status: { type: 'string', enum: [...WBS_STATUSES] },
  sortOrder: { type: 'integer' },
} as const;

const requiredFields = [
  'wbsCode',
  'wbsName',
  'status',
  'sortOrder',
] as const;

export const wbsCreateSchema = {
  body: {
    type: 'object',
    required: [...requiredFields],
    additionalProperties: false,
    properties: createProperties,
  },
} as const;

export const wbsUpdateSchema = {
  params: idParam,
  body: {
    type: 'object',
    required: [...requiredFields],
    additionalProperties: false,
    properties: createProperties,
  },
} as const;

export const wbsIdParamSchema = {
  params: idParam,
} as const;

export const wbsProjectIdParamSchema = {
  params: projectIdParam,
} as const;

export const wbsParentIdParamSchema = {
  params: parentIdParam,
} as const;

export const wbsSearchSchema = {
  querystring: {
    type: 'object',
    additionalProperties: false,
    properties: {
      projectId: { type: 'integer', minimum: 1 },
      keyword: { type: 'string', maxLength: 200 },
      status: { type: 'string', enum: [...WBS_STATUSES] },
      parentId: { type: 'integer', minimum: 1 },
      sortBy: { type: 'string', default: 'sortOrder' },
      direction: {
        type: 'string',
        enum: ['ASC', 'DESC'],
        default: 'ASC',
      },
      page: { type: 'integer', minimum: 0, default: 0 },
      size: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
    },
  },
} as const;

export const wbsStatusChangeSchema = {
  params: idParam,
  querystring: {
    type: 'object',
    required: ['status'],
    additionalProperties: false,
    properties: {
      status: { type: 'string', enum: [...WBS_STATUSES] },
    },
  },
} as const;

export const wbsSortOrderChangeSchema = {
  params: idParam,
  querystring: {
    type: 'object',
    required: ['sortOrder'],
    additionalProperties: false,
    properties: {
      sortOrder: { type: 'integer' },
    },
  },
} as const;
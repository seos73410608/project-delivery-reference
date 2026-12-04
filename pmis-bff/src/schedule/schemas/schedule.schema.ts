export const SCHEDULE_STATUSES = [
  'PLANNED',
  'IN_PROGRESS',
  'COMPLETED',
  'ON_HOLD',
  'CANCELLED',
] as const;

const scheduleStatusSchema = {
  type: 'string',
  enum: SCHEDULE_STATUSES,
} as const;

const positiveIdSchema = {
  type: 'integer',
  minimum: 1,
} as const;

const dateSchema = {
  type: 'string',
  format: 'date',
} as const;

const scheduleDescriptionSchema = {
  anyOf: [
    { type: 'string' },
    { type: 'null' },
  ],
} as const;

/**
 * Schedule ID path parameter
 */
export const scheduleIdParamSchema = {
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: {
    id: {
      type: 'string',
      pattern: '^[1-9][0-9]*$',
    },
  },
} as const;

/**
 * Project ID path parameter
 */
export const scheduleProjectIdParamSchema = {
  type: 'object',
  required: ['projectId'],
  additionalProperties: false,
  properties: {
    projectId: {
      type: 'string',
      pattern: '^[1-9][0-9]*$',
    },
  },
} as const;

/**
 * WBS ID path parameter
 */
export const scheduleWbsIdParamSchema = {
  type: 'object',
  required: ['wbsId'],
  additionalProperties: false,
  properties: {
    wbsId: {
      type: 'string',
      pattern: '^[1-9][0-9]*$',
    },
  },
} as const;

/**
 * Schedule create request body
 */
export const scheduleCreateSchema = {
  type: 'object',
  required: [
    'wbsId',
    'scheduleName',
    'startDate',
    'endDate',
    'status',
    'sortOrder',
  ],
  additionalProperties: false,
  properties: {
    wbsId: positiveIdSchema,
    scheduleName: {
      type: 'string',
      minLength: 1,
      maxLength: 200,
    },
    startDate: dateSchema,
    endDate: dateSchema,
    status: scheduleStatusSchema,
    sortOrder: {
      type: 'integer',
      minimum: 1,
    },
    description: scheduleDescriptionSchema,
  },
} as const;

/**
 * Schedule update request body
 */
export const scheduleUpdateSchema = {
  type: 'object',
  required: [
    'wbsId',
    'scheduleName',
    'startDate',
    'endDate',
    'status',
    'sortOrder',
  ],
  additionalProperties: false,
  properties: {
    wbsId: positiveIdSchema,
    scheduleName: {
      type: 'string',
      minLength: 1,
      maxLength: 200,
    },
    startDate: dateSchema,
    endDate: dateSchema,
    status: scheduleStatusSchema,
    sortOrder: {
      type: 'integer',
      minimum: 1,
    },
    description: scheduleDescriptionSchema,
  },
} as const;

/**
 * Schedule search query
 */
export const scheduleSearchSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    projectId: positiveIdSchema,
    wbsId: positiveIdSchema,
    keyword: {
      type: 'string',
    },
    status: scheduleStatusSchema,
    sortBy: {
      type: 'string',
      enum: [
        'id',
        'scheduleName',
        'startDate',
        'endDate',
        'sortOrder',
        'createdAt',
        'updatedAt',
      ],
    },
    direction: {
      type: 'string',
      enum: ['ASC', 'DESC'],
    },
    page: {
      type: 'integer',
      minimum: 0,
      default: 0,
    },
    size: {
      type: 'integer',
      minimum: 1,
      maximum: 100,
      default: 20,
    },
  },
} as const;

/**
 * Schedule period search query
 */
export const schedulePeriodSearchSchema = {
  type: 'object',
  required: ['searchStart', 'searchEnd'],
  additionalProperties: false,
  properties: {
    projectId: positiveIdSchema,
    wbsId: positiveIdSchema,
    keyword: {
      type: 'string',
    },
    status: scheduleStatusSchema,
    sortBy: {
      type: 'string',
      enum: [
        'id',
        'scheduleName',
        'startDate',
        'endDate',
        'sortOrder',
        'createdAt',
        'updatedAt',
      ],
    },
    direction: {
      type: 'string',
      enum: ['ASC', 'DESC'],
    },
    page: {
      type: 'integer',
      minimum: 0,
      default: 0,
    },
    size: {
      type: 'integer',
      minimum: 1,
      maximum: 100,
      default: 20,
    },
    searchStart: dateSchema,
    searchEnd: dateSchema,
  },
} as const;

/**
 * Schedule calendar query
 */
export const scheduleCalendarSchema = {
  type: 'object',
  required: ['startDate', 'endDate'],
  additionalProperties: false,
  properties: {
    startDate: dateSchema,
    endDate: dateSchema,
    wbsId: positiveIdSchema,
    status: scheduleStatusSchema,
  },
} as const;

/**
 * Schedule status change request body
 */
export const scheduleStatusChangeSchema = {
  type: 'object',
  required: ['status'],
  additionalProperties: false,
  properties: {
    status: scheduleStatusSchema,
  },
} as const;

/**
 * Schedule sort order change request body
 */
export const scheduleSortOrderChangeSchema = {
  type: 'object',
  required: ['sortOrder'],
  additionalProperties: false,
  properties: {
    sortOrder: {
      type: 'integer',
      minimum: 1,
    },
  },
} as const;
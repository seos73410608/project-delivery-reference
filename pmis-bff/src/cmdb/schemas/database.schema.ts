const databaseImportanceValues = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
] as const;

const databaseStatusValues = [
  "PLANNED",
  "ACTIVE",
  "INACTIVE",
  "RETIRED",
] as const;

const requiredTextSchema = (maxLength: number) => ({
  type: "string",
  minLength: 1,
  maxLength,
  pattern: ".*\\S.*",
} as const);

const optionalTextSchema = (maxLength: number) => ({
  type: "string",
  maxLength,
} as const);

/**
 * Database 등록 요청 검증
 */
export const createDatabaseBodySchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "databaseName",
    "importance",
    "status",
  ],
  properties: {
    databaseName: requiredTextSchema(200),
    purpose: optionalTextSchema(500),
    importance: {
      type: "string",
      enum: databaseImportanceValues,
    },
    status: {
      type: "string",
      enum: databaseStatusValues,
    },
    description: optionalTextSchema(5000),
  },
} as const;

/**
 * Database 수정 요청 검증
 */
export const updateDatabaseBodySchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "databaseName",
    "importance",
    "status",
  ],
  properties: {
    databaseName: requiredTextSchema(200),
    purpose: optionalTextSchema(500),
    importance: {
      type: "string",
      enum: databaseImportanceValues,
    },
    status: {
      type: "string",
      enum: databaseStatusValues,
    },
    description: optionalTextSchema(5000),
  },
} as const;

/**
 * Database 상태 변경 요청 검증
 */
export const changeDatabaseStatusBodySchema = {
  type: "object",
  additionalProperties: false,
  required: ["status"],
  properties: {
    status: {
      type: "string",
      enum: databaseStatusValues,
    },
  },
} as const;

/**
 * Database 검색 조건 검증
 */
export const searchDatabasesQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    databaseInstanceId: {
      type: "integer",
      minimum: 1,
    },
    importance: {
      type: "string",
      enum: databaseImportanceValues,
    },
    status: {
      type: "string",
      enum: databaseStatusValues,
    },
    keyword: {
      type: "string",
      maxLength: 200,
    },
  },
} as const;
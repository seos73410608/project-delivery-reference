
const databaseInstanceEnvironmentValues = [
  "DEV",
  "TEST",
  "STAGING",
  "PROD",
] as const;

const databaseInstanceStatusValues = [
  "PLANNED",
  "ACTIVE",
  "INACTIVE",
  "RETIRED",
] as const;

const databaseInstanceImportanceValues = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
] as const;

const databaseInstanceSortFieldValues = [
  "id",
  "instanceName",
  "dbmsProduct",
  "dbmsVersion",
  "environment",
  "importance",
  "status",
  "createdAt",
  "updatedAt",
] as const;

const sortDirectionValues = ["ASC", "DESC"] as const;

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

const positiveIdSchema = {
  type: "integer",
  minimum: 1,
} as const;

export const searchDatabaseInstancesQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    keyword: {
      type: "string",
    },
    environment: {
      type: "string",
      enum: databaseInstanceEnvironmentValues,
    },
    status: {
      type: "string",
      enum: databaseInstanceStatusValues,
    },
    sortBy: {
      type: "string",
      enum: databaseInstanceSortFieldValues,
    },
    direction: {
      type: "string",
      enum: sortDirectionValues,
    },
    page: {
      type: "integer",
      minimum: 0,
    },
    size: {
      type: "integer",
      minimum: 1,
    },
  },
} as const;

/**
 * DatabaseInstance 등록 요청
 *
 * CI 연결 방식:
 * 1. CI 미연결: ciId, ciName, ciTypeId 생략
 * 2. 기존 CI 연결: ciId 전달
 * 3. 신규 CI 생성: ciName, ciTypeId 함께 전달
 */
export const createDatabaseInstanceBodySchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "instanceName",
    "dbmsProduct",
    "environment",
    "importance",
    "status",
  ],
  properties: {
    instanceName: requiredTextSchema(200),
    dbmsProduct: requiredTextSchema(100),
    dbmsVersion: optionalTextSchema(100),
    environment: {
      type: "string",
      enum: databaseInstanceEnvironmentValues,
    },
    importance: {
      type: "string",
      enum: databaseInstanceImportanceValues,
    },
    status: {
      type: "string",
      enum: databaseInstanceStatusValues,
    },
    description: optionalTextSchema(5000),

    ciId: positiveIdSchema,
    ciName: optionalTextSchema(200),
    ciTypeId: positiveIdSchema,
    managerId: positiveIdSchema,
    location: optionalTextSchema(200),
    ciDescription: optionalTextSchema(5000),
  },
  allOf: [
    {
      not: {
        required: ["ciId", "ciName"],
      },
    },
    {
      not: {
        required: ["ciId", "ciTypeId"],
      },
    },
    {
      anyOf: [
        {
          not: {
            anyOf: [
              { required: ["ciName"] },
              { required: ["ciTypeId"] },
            ],
          },
        },
        {
          required: ["ciName", "ciTypeId"],
        },
      ],
    },
  ],
} as const;

/**
 * DatabaseInstance 수정 요청
 *
 * PUT 방식으로 전체 수정 대상 필드를 전달한다.
 * CI 연결 정보는 수정 대상에 포함하지 않는다.
 */
export const updateDatabaseInstanceBodySchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "instanceName",
    "dbmsProduct",
    "environment",
    "importance",
    "status",
  ],
  properties: {
    instanceName: requiredTextSchema(200),
    dbmsProduct: requiredTextSchema(100),
    dbmsVersion: optionalTextSchema(100),
    environment: {
      type: "string",
      enum: databaseInstanceEnvironmentValues,
    },
    importance: {
      type: "string",
      enum: databaseInstanceImportanceValues,
    },
    status: {
      type: "string",
      enum: databaseInstanceStatusValues,
    },
    description: optionalTextSchema(5000),
  },
} as const;

/**
 * DatabaseInstance 상태 변경 요청
 */
export const changeDatabaseInstanceStatusBodySchema = {
  type: "object",
  additionalProperties: false,
  required: ["status"],
  properties: {
    status: {
      type: "string",
      enum: databaseInstanceStatusValues,
    },
  },
} as const;

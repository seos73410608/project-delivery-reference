
const serverCategoryValues = [
  "PHYSICAL",
  "VIRTUAL",
] as const;

const ciEnvironmentValues = [
  "DEV",
  "TEST",
  "STAGING",
  "PROD",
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

export const serverCiIdParamsSchema = {
  type: "object",
  required: ["ciId"],
  additionalProperties: false,
  properties: {
    ciId: {
      type: "integer",
      minimum: 1,
    },
  },
} as const;

export const createServerBodySchema = {
  type: "object",
  required: [
    "ciName",
    "ciTypeId",
    "hostname",
    "serverCategory",
  ],
  additionalProperties: false,
  properties: {
    ciName: requiredTextSchema(200),
    ciTypeId: {
      type: "integer",
      minimum: 1,
    },
    hostname: requiredTextSchema(200),
    serverCategory: {
      type: "string",
      enum: serverCategoryValues,
    },
    environment: {
      type: "string",
      enum: ciEnvironmentValues,
    },
    managerId: {
      type: "integer",
      minimum: 1,
    },
    location: optionalTextSchema(200),
    description: optionalTextSchema(5000),
    managementIp: optionalTextSchema(100),
    osName: optionalTextSchema(100),
    osVersion: optionalTextSchema(100),
    cpuCores: {
      type: "integer",
      minimum: 1,
    },
    memorySizeMb: {
      type: "integer",
      minimum: 1,
    },
    virtualizationPlatform: optionalTextSchema(100),
  },
} as const;

export const updateServerDetailBodySchema = {
  type: "object",
  required: [
    "hostname",
    "serverCategory",
  ],
  additionalProperties: false,
  properties: {
    hostname: requiredTextSchema(200),
    serverCategory: {
      type: "string",
      enum: serverCategoryValues,
    },
    managementIp: optionalTextSchema(100),
    osName: optionalTextSchema(100),
    osVersion: optionalTextSchema(100),
    cpuCores: {
      type: "integer",
      minimum: 1,
    },
    memorySizeMb: {
      type: "integer",
      minimum: 1,
    },
    virtualizationPlatform: optionalTextSchema(100),
  },
} as const;

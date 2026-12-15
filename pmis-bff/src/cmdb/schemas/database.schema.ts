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
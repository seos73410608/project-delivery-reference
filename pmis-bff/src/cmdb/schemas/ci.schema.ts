const ciStatusValues = [
  "PLANNED",
  "ACTIVE",
  "INACTIVE",
  "MAINTENANCE",
  "RETIRED",
  "DISPOSED",
] as const;

const requiredTextSchema = (maxLength: number) => ({
  type: "string",
  minLength: 1,
  maxLength,
  pattern: ".*\\S.*",
} as const);

export const ciIdParamsSchema = {
  type: "object",
  required: ["id"],
  additionalProperties: false,
  properties: {
    id: {
      type: "integer",
      minimum: 1,
    },
  },
} as const;

export const createCiBodySchema = {
  type: "object",
  required: ["ciName", "ciTypeId"],
  additionalProperties: false,
  properties: {
    ciName: requiredTextSchema(200),
    ciTypeId: {
      type: "integer",
      minimum: 1,
    },
    environment: {
      type: "string",
    },
    managerId: {
      type: "integer",
      minimum: 1,
    },
    location: {
      type: "string",
      maxLength: 200,
    },
    description: {
      type: "string",
      maxLength: 5000,
    },
  },
} as const;

export const updateCiBodySchema = {
  type: "object",
  required: ["ciName", "ciTypeId"],
  additionalProperties: false,
  properties: {
    ciName: requiredTextSchema(200),
    ciTypeId: {
      type: "integer",
      minimum: 1,
    },
    environment: {
      type: "string",
    },
    managerId: {
      type: "integer",
      minimum: 1,
    },
    location: {
      type: "string",
      maxLength: 200,
    },
    description: {
      type: "string",
      maxLength: 5000,
    },
  },
} as const;

export const changeCiStatusBodySchema = {
  type: "object",
  required: ["status"],
  additionalProperties: false,
  properties: {
    status: {
      type: "string",
      enum: ciStatusValues,
    },
  },
} as const;
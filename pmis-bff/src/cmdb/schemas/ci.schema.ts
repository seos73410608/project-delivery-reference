
const ciStatusValues = [
  "PLANNED",
  "ACTIVE",
  "INACTIVE",
  "MAINTENANCE",
  "RETIRED",
  "DISPOSED",
] as const;

const ciSortFieldValues = [
  "ciName",
  "ciCode",
  "status",
  "environment",
  "location",
] as const;

const sortDirectionValues = ["ASC", "DESC"] as const;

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

export const searchCiQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    keyword: {
      type: "string",
    },
    ciTypeId: {
      type: "integer",
      minimum: 1,
    },
    status: {
      type: "string",
      enum: ciStatusValues,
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
    },
    page: {
      type: "integer",
    },
    size: {
      type: "integer",
    },
    sortBy: {
      type: "string",
      enum: ciSortFieldValues,
    },
    direction: {
      type: "string",
      enum: sortDirectionValues,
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
  required: ["ciName", "ciTypeId", "version"],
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
    version: {
      type: "integer",
      minimum: 0,
    },
  },
} as const;

export const changeCiStatusBodySchema = {
  type: "object",
  required: ["status", "version"],
  additionalProperties: false,
  properties: {
    status: {
      type: "string",
      enum: ciStatusValues,
    },
    version: {
      type: "integer",
      minimum: 0,
    },
  },
} as const;

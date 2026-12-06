const requiredTextSchema = (maxLength: number) => ({
  type: "string",
  minLength: 1,
  maxLength,
  pattern: ".*\\S.*",
} as const);

const nullableTextSchema = {
  anyOf: [
    { type: "string" },
    { type: "null" },
  ],
} as const;

export const ciTypeIdParamsSchema = {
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

export const ciTypeAttributeParamsSchema = {
  type: "object",
  required: ["ciTypeId"],
  additionalProperties: false,
  properties: {
    ciTypeId: {
      type: "integer",
      minimum: 1,
    },
  },
} as const;

export const createCiTypeBodySchema = {
  type: "object",
  required: ["code", "name", "assignable"],
  additionalProperties: false,
  properties: {
    code: requiredTextSchema(50),
    name: requiredTextSchema(100),
    parentId: {
      anyOf: [
        { type: "integer", minimum: 1 },
        { type: "null" },
      ],
    },
    description: nullableTextSchema,
    assignable: {
      type: "boolean",
    },
    sortOrder: {
      type: "integer",
    },
  },
} as const;

export const updateCiTypeBodySchema = {
  type: "object",
  required: ["name", "assignable", "sortOrder"],
  additionalProperties: false,
  properties: {
    name: requiredTextSchema(100),
    parentId: {
      anyOf: [
        { type: "integer", minimum: 1 },
        { type: "null" },
      ],
    },
    description: nullableTextSchema,
    assignable: {
      type: "boolean",
    },
    sortOrder: {
      type: "integer",
    },
  },
} as const;
const relationshipDirections = [
  "OUTGOING",
  "INCOMING",
  "ALL",
] as const;

const relationshipStatuses = [
  "ACTIVE",
  "INACTIVE",
] as const;

export const ciRelationshipCiIdParamsSchema = {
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

export const ciRelationshipIdParamsSchema = {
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

export const getCiRelationshipsQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    direction: {
      type: "string",
      enum: relationshipDirections,
    },
    status: {
      type: "string",
      enum: relationshipStatuses,
    },
    relationshipTypeId: {
      type: "integer",
      minimum: 1,
    },
  },
} as const;

export const createCiRelationshipBodySchema = {
  type: "object",
  required: ["targetCiId", "relationshipTypeId"],
  additionalProperties: false,
  properties: {
    targetCiId: {
      type: "integer",
      minimum: 1,
    },
    relationshipTypeId: {
      type: "integer",
      minimum: 1,
    },
    description: {
      anyOf: [
        {
          type: "string",
          maxLength: 1000,
        },
        {
          type: "null",
        },
      ],
    },
  },
} as const;

export const updateCiRelationshipBodySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    description: {
      anyOf: [
        {
          type: "string",
          maxLength: 1000,
        },
        {
          type: "null",
        },
      ],
    },
  },
} as const;

export const deactivateCiRelationshipBodySchema = {
  type: "object",
  required: ["reason"],
  additionalProperties: false,
  properties: {
    reason: {
      type: "string",
      minLength: 1,
      maxLength: 500,
      pattern: ".*\\S.*",
    },
  },
} as const;

export const createCiRelationshipTypeBodySchema = {
  type: "object",
  required: ["code", "name", "sortOrder"],
  additionalProperties: false,
  properties: {
    code: {
      type: "string",
      minLength: 1,
      maxLength: 50,
      pattern: ".*\\S.*",
    },
    name: {
      type: "string",
      minLength: 1,
      maxLength: 100,
      pattern: ".*\\S.*",
    },
    description: {
      anyOf: [
        {
          type: "string",
          maxLength: 500,
        },
        {
          type: "null",
        },
      ],
    },
    sortOrder: {
      type: "integer",
      minimum: 0,
    },
  },
} as const;

export const updateCiRelationshipTypeBodySchema = {
  type: "object",
  required: ["name", "sortOrder"],
  additionalProperties: false,
  properties: {
    name: {
      type: "string",
      minLength: 1,
      maxLength: 100,
      pattern: ".*\\S.*",
    },
    description: {
      anyOf: [
        {
          type: "string",
          maxLength: 500,
        },
        {
          type: "null",
        },
      ],
    },
    sortOrder: {
      type: "integer",
      minimum: 0,
    },
  },
} as const;
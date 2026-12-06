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

export const ciChangeHistoryQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    page: {
      type: "integer",
      minimum: 0,
      default: 0,
    },
    size: {
      type: "integer",
      minimum: 1,
      maximum: 100,
      default: 20,
    },
    sortBy: {
      type: "string",
    },
    direction: {
      type: "string",
      enum: ["ASC", "DESC"],
    },
  },
} as const;

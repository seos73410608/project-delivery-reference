const positiveIdSchema = {
  type: "string",
  pattern: "^[1-9][0-9]*$",
} as const;

const positiveIntegerSchema = {
  type: "integer",
  minimum: 1,
} as const;

const operationParticipantRoleSchema = {
  type: "string",
  enum: [
    "SERVICE_OWNER",
    "OPERATOR",
    "SERVICE_PROVIDER",
    "SUPPORT_PROVIDER",
    "CUSTOMER",
    "PARTNER",
  ],
} as const;

export const operationParticipantOperationIdParamsSchema = {
  type: "object",
  required: ["operationId"],
  additionalProperties: false,
  properties: {
    operationId: positiveIdSchema,
  },
} as const;

export const operationParticipantIdParamsSchema = {
  type: "object",
  required: ["operationId", "participantId"],
  additionalProperties: false,
  properties: {
    operationId: positiveIdSchema,
    participantId: positiveIdSchema,
  },
} as const;

export const operationParticipantsQuerySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    plannedHandoverDate: {
      type: "string",
      format: "date",
    },
  },
} as const;

export const createOperationParticipantBodySchema = {
  type: "object",
  required: ["companyId", "role", "effectiveFrom"],
  additionalProperties: false,
  properties: {
    companyId: positiveIntegerSchema,
    organizationId: positiveIntegerSchema,
    role: operationParticipantRoleSchema,
    primary: {
      type: "boolean",
      default: false,
    },
    effectiveFrom: {
      type: "string",
      format: "date",
    },
    description: {
      type: "string",
      maxLength: 500,
    },
  },
} as const;

export const changeOperationParticipantPrimaryBodySchema = {
  type: "object",
  required: ["primary"],
  additionalProperties: false,
  properties: {
    primary: {
      type: "boolean",
    },
  },
} as const;

export const closeOperationParticipantBodySchema = {
  type: "object",
  required: ["effectiveTo"],
  additionalProperties: false,
  properties: {
    effectiveTo: {
      type: "string",
      format: "date",
    },
  },
} as const;
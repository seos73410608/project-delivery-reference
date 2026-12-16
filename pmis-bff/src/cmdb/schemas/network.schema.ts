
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

const positiveIntegerSchema = {
  type: "integer",
  minimum: 1,
} as const;

const nonNegativeIntegerSchema = {
  type: "integer",
  minimum: 0,
} as const;

const optionalBooleanSchema = {
  type: "boolean",
} as const;

export const networkCiIdParamsSchema = {
  type: "object",
  required: ["ciId"],
  additionalProperties: false,
  properties: {
    ciId: positiveIntegerSchema,
  },
} as const;

export const createNetworkBodySchema = {
  type: "object",
  required: [
    "ciName",
    "ciTypeId",
    "hostname",
  ],
  additionalProperties: false,
  properties: {
    ciName: requiredTextSchema(200),
    ciTypeId: positiveIntegerSchema,
    environment: {
      type: "string",
      enum: ciEnvironmentValues,
    },
    managerId: positiveIntegerSchema,
    location: optionalTextSchema(200),
    description: optionalTextSchema(5000),

    hostname: requiredTextSchema(200),
    manufacturer: optionalTextSchema(100),
    modelName: optionalTextSchema(100),
    managementIp: optionalTextSchema(100),
    serialNumber: optionalTextSchema(100),
    firmwareVersion: optionalTextSchema(100),
    installationLocation: optionalTextSchema(200),

    switchLayer: optionalTextSchema(30),
    portCount: positiveIntegerSchema,
    poeSupported: optionalBooleanSchema,
    vlanSupported: optionalBooleanSchema,
    stackingSupported: optionalBooleanSchema,

    routingType: optionalTextSchema(50),
    routingProtocols: {
      type: "array",
      items: {
        type: "string",
      },
    },
    wanInterfaceCount: nonNegativeIntegerSchema,
    lanInterfaceCount: nonNegativeIntegerSchema,
    routerHaSupported: optionalBooleanSchema,

    firewallType: optionalTextSchema(50),
    throughputMbps: {
      type: "number",
      exclusiveMinimum: 0,
    },
    vpnSupported: optionalBooleanSchema,
    ipsSupported: optionalBooleanSchema,
    firewallHaSupported: optionalBooleanSchema,
  },
} as const;

export const updateNetworkDetailBodySchema = {
  type: "object",
  required: ["hostname"],
  additionalProperties: false,
  properties: {
    hostname: requiredTextSchema(200),
    manufacturer: optionalTextSchema(100),
    modelName: optionalTextSchema(100),
    managementIp: optionalTextSchema(100),
    serialNumber: optionalTextSchema(100),
    firmwareVersion: optionalTextSchema(100),
    installationLocation: optionalTextSchema(200),

    switchLayer: optionalTextSchema(30),
    portCount: positiveIntegerSchema,
    poeSupported: optionalBooleanSchema,
    vlanSupported: optionalBooleanSchema,
    stackingSupported: optionalBooleanSchema,

    routingType: optionalTextSchema(50),
    routingProtocols: {
      type: "array",
      items: {
        type: "string",
      },
    },
    wanInterfaceCount: nonNegativeIntegerSchema,
    lanInterfaceCount: nonNegativeIntegerSchema,
    routerHaSupported: optionalBooleanSchema,

    firewallType: optionalTextSchema(50),
    throughputMbps: {
      type: "number",
      exclusiveMinimum: 0,
    },
    vpnSupported: optionalBooleanSchema,
    ipsSupported: optionalBooleanSchema,
    firewallHaSupported: optionalBooleanSchema,
  },
} as const;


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

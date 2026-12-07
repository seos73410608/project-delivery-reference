import type { ConfigurationItemResponse } from "../../cmdb/types/ci.types.js";

export interface LinkConfigurationItemRequest {
  ciId: number;
}

export interface ProjectConfigurationItemResponse {
  id: number;
  configurationItem: ConfigurationItemResponse;
  createdAt: string;
}

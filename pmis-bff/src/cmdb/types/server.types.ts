
import type { CiStatus } from "./ci.types.js";

export type CiEnvironment =
  | "DEV"
  | "TEST"
  | "STAGING"
  | "PROD";

export type ServerCategory =
  | "PHYSICAL"
  | "VIRTUAL";

export interface CreateServerRequest {
  ciName: string;
  ciTypeId: number;
  hostname: string;
  serverCategory: ServerCategory;
  environment?: CiEnvironment;
  managerId?: number;
  location?: string;
  description?: string;
  managementIp?: string;
  osName?: string;
  osVersion?: string;
  cpuCores?: number;
  memorySizeMb?: number;
  virtualizationPlatform?: string;
}

export interface UpdateServerDetailRequest {
  hostname: string;
  serverCategory: ServerCategory;
  managementIp?: string;
  osName?: string;
  osVersion?: string;
  cpuCores?: number;
  memorySizeMb?: number;
  virtualizationPlatform?: string;
}

export interface ServerDetailResponse {
  hostname: string;
  managementIp: string | null;
  serverCategory: ServerCategory;
  osName: string | null;
  osVersion: string | null;
  cpuCores: number | null;
  memorySizeMb: number | null;
  virtualizationPlatform: string | null;
}

export interface ServerRegistrationResponse {
  id: number;
  ciCode: string;
  ciName: string;
  ciTypeId: number;
  ciTypeCode: string;
  ciTypeName: string;
  status: CiStatus;
  environment: CiEnvironment | null;
  managerId: number | null;
  managerName: string | null;
  location: string | null;
  description: string | null;
  serverDetail: ServerDetailResponse;
  createdAt: string;
  updatedAt: string;
}

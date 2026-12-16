
import type { CiEnvironment } from "./server.types.js";
import type { ConfigurationItemResponse } from "./ci.types.js";

export type NetworkCiType = "SWITCH" | "ROUTER" | "FIREWALL";

export interface CreateNetworkRequest {
  ciName: string;
  ciTypeId: number;
  environment?: CiEnvironment;
  managerId?: number;
  location?: string;
  description?: string;

  hostname: string;
  manufacturer?: string;
  modelName?: string;
  managementIp?: string;
  serialNumber?: string;
  firmwareVersion?: string;
  installationLocation?: string;

  switchLayer?: string;
  portCount?: number;
  poeSupported?: boolean;
  vlanSupported?: boolean;
  stackingSupported?: boolean;

  routingType?: string;
  routingProtocols?: string[];
  wanInterfaceCount?: number;
  lanInterfaceCount?: number;
  routerHaSupported?: boolean;

  firewallType?: string;
  throughputMbps?: number;
  vpnSupported?: boolean;
  ipsSupported?: boolean;
  firewallHaSupported?: boolean;
}

export interface UpdateNetworkDetailRequest {
  hostname: string;
  manufacturer?: string;
  modelName?: string;
  managementIp?: string;
  serialNumber?: string;
  firmwareVersion?: string;
  installationLocation?: string;

  switchLayer?: string;
  portCount?: number;
  poeSupported?: boolean;
  vlanSupported?: boolean;
  stackingSupported?: boolean;

  routingType?: string;
  routingProtocols?: string[];
  wanInterfaceCount?: number;
  lanInterfaceCount?: number;
  routerHaSupported?: boolean;

  firewallType?: string;
  throughputMbps?: number;
  vpnSupported?: boolean;
  ipsSupported?: boolean;
  firewallHaSupported?: boolean;
}

export interface NetworkDetailResponse {
  hostname: string;
  manufacturer: string | null;
  modelName: string | null;
  managementIp: string | null;
  serialNumber: string | null;
  firmwareVersion: string | null;
  installationLocation: string | null;
}

export interface SwitchDetailResponse {
  switchLayer: string;
  portCount: number;
  poeSupported: boolean;
  vlanSupported: boolean;
  stackingSupported: boolean;
}

export interface RouterDetailResponse {
  routingType: string;
  routingProtocols: string[];
  wanInterfaceCount: number;
  lanInterfaceCount: number;
  haSupported: boolean;
}

export interface FirewallDetailResponse {
  firewallType: string;
  throughputMbps: number | null;
  vpnSupported: boolean;
  ipsSupported: boolean;
  haSupported: boolean;
}

export interface NetworkRegistrationResponse {
  configurationItem: ConfigurationItemResponse;
  networkDetail: NetworkDetailResponse;
  switchDetail: SwitchDetailResponse | null;
  routerDetail: RouterDetailResponse | null;
  firewallDetail: FirewallDetailResponse | null;
}

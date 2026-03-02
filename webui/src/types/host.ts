export interface Host {
  id: string;
  name: string;
  ip: string;
  osType: string;
  osVersion: string;
  dockerVersion: string;
  agentVersion: string;
  labels: Record<string, string>;
  status: 'online' | 'offline';
  cpuUsage: number;
  memoryUsage: number;
  memoryTotal: string;
  containers: number;
  installedApps: string[];
}

export interface HostStats {
  total: number;
  online: number;
  offline: number;
  linux: number;
  windows: number;
}

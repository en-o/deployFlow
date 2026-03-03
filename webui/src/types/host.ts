export interface HostToolConfig {
  docker: { installed: boolean; version: string };
  maven: { installed: boolean; version: string };
  git: { installed: boolean; version: string };
  node: { installed: boolean; version: string; npmRegistry?: string };
  java: { installed: boolean; version: string; javaHome?: string };
  python: { installed: boolean; version: string };
  nginx: { installed: boolean; version: string };
}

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
  toolConfig: HostToolConfig;
}

export interface HostStats {
  total: number;
  online: number;
  offline: number;
  linux: number;
  windows: number;
}

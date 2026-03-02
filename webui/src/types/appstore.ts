import type { EnvVariable } from './env-variable';

export interface AppStoreItem {
  id: string;
  name: string;
  description: string;
  category: 'database' | 'cache' | 'mq' | 'search' | 'monitor' | 'other';
  icon: string;
  version: string;
  composeYaml: string;
  defaultEnv: EnvVariable[];
  ports: { container: number; host: number; description: string }[];
  volumes: { container: string; host: string; description: string }[];
  installGuide: string;
}

export interface InstalledApp {
  id: string;
  appId: string;
  name: string;
  version: string;
  hostId: string;
  status: 'running' | 'stopped' | 'error';
  env: Record<string, string>;
  ports: { container: number; host: number }[];
  createdAt: string;
}

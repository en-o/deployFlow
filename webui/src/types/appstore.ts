import type { EnvVariable } from './env-variable';

export type AppStoreType = 'infrastructure' | 'business';
export type AppCategory =
  | 'database' | 'cache' | 'mq' | 'search' | 'monitor' | 'runtime' | 'tool'
  | 'business_service' | 'project_template';

export interface AppStoreItem {
  id: string;
  name: string;
  description: string;
  category: AppCategory;
  icon: string;
  version: string;
  composeYaml: string;
  defaultEnv: EnvVariable[];
  ports: { container: number; host: number; description: string }[];
  volumes: { container: string; host: string; description: string }[];
  installGuide: string;
  storeType: AppStoreType;
  sourceProjectId?: string;
  sourceRepositoryId?: string;
  publishedBy?: string;
  publishedAt?: string;
  dockerImage?: string;
  tags?: string[];
}

export interface InstalledApp {
  id: string;
  appId: string;
  name: string;
  version: string;
  hostId: string;
  hostIds: string[];
  status: 'running' | 'stopped' | 'error';
  env: Record<string, string>;
  ports: { container: number; host: number }[];
  createdAt: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  sourceProjectId: string;
  techStack: string[];
  repositories: { name: string; type: string; gitUrl: string }[];
  composeYaml: string;
  envTemplate: EnvVariable[];
  publishedBy: string;
  publishedAt: string;
  downloads: number;
}

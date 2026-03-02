export interface Project {
  id: string;
  name: string;
  description: string;
  techStack: string[];
  status: 'running' | 'error' | 'pending' | 'building';
  version: string;
  hosts: string[];
  lastDeploy: string;
  repositories: Repository[];
  requiredEnvironments: string[];
}

export interface Repository {
  id: string;
  projectId: string;
  name: string;
  gitUrl: string;
  type: 'backend' | 'frontend' | 'config' | 'gateway';
  branch: string;
  dockerfile?: string;
  buildScript?: string;
  outputPath?: string;
}

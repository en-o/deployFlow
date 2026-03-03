export interface ProjectHostAssignment {
  hostId: string;
  role: 'build' | 'deploy' | 'nginx' | 'general';
  assignedAt: string;
}

export interface RepositoryBuildConfig {
  buildCommand: string;
  dockerfile?: string;
  buildArgs?: string;
  outputPath?: string;
  imageName?: string;
  imageTag?: 'latest' | 'git-hash' | 'version' | 'custom';
  preBuildCommand?: string;
  postBuildCommand?: string;
  testCommand?: string;
  testFramework?: 'playwright' | 'jest' | 'pytest' | 'junit' | 'custom';
}

export interface RepositoryDeployConfig {
  deployCommand?: string;
  healthCheckUrl?: string;
  healthCheckTimeout?: number;
  deployStrategy?: 'rolling' | 'blue_green' | 'recreate';
  port?: number;
  envFile?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  techStack: string[];
  status: 'running' | 'error' | 'pending' | 'building';
  version: string;
  hosts: ProjectHostAssignment[];
  lastDeploy: string;
  repositories: Repository[];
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
  buildConfig?: RepositoryBuildConfig;
  deployConfig?: RepositoryDeployConfig;
  lastBuildStatus?: 'success' | 'failed' | 'building' | 'never';
  lastBuildAt?: string;
  lastBuildVersion?: string;
}

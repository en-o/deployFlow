export interface Pipeline {
  id: string;
  name: string;
  projectId: string;
  environment: 'test' | 'staging' | 'prod';
  triggerType: 'webhook' | 'schedule' | 'manual';
  status: 'running' | 'success' | 'failed' | 'pending';
  stages: PipelineStage[];
  lastRun?: string;
  duration?: string;
}

export interface PipelineStage {
  id: string;
  name: string;
  type: 'build' | 'deploy' | 'test' | 'approval' | 'env_check';
  status: 'pending' | 'running' | 'success' | 'failed' | 'skipped';
  repositoryId?: string;
  targetHosts?: string[];
  requiredEnv?: string;
  duration?: string;
  log?: string;
}

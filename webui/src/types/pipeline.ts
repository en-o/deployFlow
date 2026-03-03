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
  type: 'build' | 'deploy' | 'test' | 'approval' | 'env_check' | 'nginx_config' | 'prod_migration';
  status: 'pending' | 'running' | 'success' | 'failed' | 'skipped';
  order: number;
  targetHosts?: string[];
  requiredEnv?: string;
  duration?: string;
  log?: string;

  // ---- 构建型 (build) ----
  repositoryIds?: string[];
  buildHost?: string;

  // ---- 部署型 (deploy) ----
  rollbackOnFail?: boolean;

  // ---- 测试型 (test) ----
  testSuiteIds?: string[];
  playwrightConfigId?: string;

  // ---- 审批型 (approval) ----
  approvers?: string[];
  approvalTimeout?: number;

  // ---- 环境检查型 (env_check) ----
  checkItems?: string[];

  // ---- Nginx配置型 (nginx_config) ----
  nginxConfigId?: string;
  nginxAction?: 'full_push' | 'reload_only';
  nginxHostId?: string;

  // ---- 生产迁移型 (prod_migration) ----
  sourceEnvironment?: 'test' | 'staging';
  targetEnvironment?: 'staging' | 'prod';
  migrationStrategy?: 'image_promote' | 'rebuild';
  requireBackup?: boolean;
  backupCommand?: string;

  // ---- 启用/禁用 ----
  enabled?: boolean;

  // ---- 并行与依赖 ----
  parallelGroup?: string;
  dependsOn?: string[];

  // ---- 通知 ----
  notifyOnFailure?: string[];
  notifyChannels?: ('email' | 'webhook' | 'dingtalk')[];

  // ---- 运行时追踪 ----
  startedAt?: string;
  finishedAt?: string;
  retryAttempt?: number;
  errorMessage?: string;
  errorType?: 'timeout' | 'command_failed' | 'health_check_failed' | 'connection_error' | 'unknown';

  // ---- 通用 ----
  timeout?: number;
  failureStrategy?: 'abort' | 'continue' | 'retry';
  retryCount?: number;
  condition?: string;
  description?: string;
}

export interface StageTemplate {
  type: PipelineStage['type'];
  label: string;
  description: string;
}

/** 流水线预设模板 */
export interface PipelineTemplate {
  id: string;
  name: string;
  description: string;
  category: 'microservice' | 'frontend' | 'database' | 'custom';
  stages: Omit<PipelineStage, 'id' | 'status'>[];
}

/** 导入/导出数据格式 */
export interface PipelineExportData {
  version: string;
  name: string;
  environment: Pipeline['environment'];
  exportedAt: string;
  stages: Omit<PipelineStage, 'id' | 'status' | 'duration' | 'log' |
    'startedAt' | 'finishedAt' | 'retryAttempt' | 'errorMessage' | 'errorType'>[];
}

/** 预检查结果 */
export interface PreflightCheckResult {
  valid: boolean;
  errors: { stageId: string; stageName: string; field: string; message: string }[];
  warnings: { stageId: string; stageName: string; message: string }[];
}

/** 运行时干预动作 */
export type InterventionAction =
  | { type: 'retry'; stageId: string }
  | { type: 'skip'; stageId: string }
  | { type: 'abort' }
  | { type: 'force_continue'; stageId: string }
  | { type: 'rollback'; stageId: string };

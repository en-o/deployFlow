import { http, HttpResponse } from 'msw';
import { mockPipelineStages, mockStageTemplates, mockPipelineTemplates, mockRollbackHistory } from '../data/pipelines';
import type { Pipeline, PipelineStage, PipelineExportData, InterventionAction } from '@/types';

let mutableStages: PipelineStage[] = [...mockPipelineStages];
let stageIdCounter = 100;

const mockPipeline: Pipeline = {
  id: 'p1',
  name: '电商平台部署',
  projectId: '1',
  environment: 'test',
  triggerType: 'manual',
  status: 'running',
  stages: mockPipelineStages,
  lastRun: '2小时前',
  duration: '12m 30s',
};

export const pipelineHandlers = [
  // Stage templates must be before /:pid routes
  http.get('/api/pipelines/stage-templates', () => {
    return HttpResponse.json(mockStageTemplates);
  }),

  // Pipeline templates
  http.get('/api/pipelines/templates', () => {
    return HttpResponse.json(mockPipelineTemplates);
  }),

  // Quick deploy
  http.post('/api/pipelines/quick-deploy', async ({ request }) => {
    const body = await request.json() as { repositoryId: string; branch: string; targetHosts: string[] };
    const buildStage: PipelineStage = {
      id: `s${++stageIdCounter}`,
      name: `构建 ${body.repositoryId}`,
      type: 'build',
      status: 'pending',
      order: 0,
      enabled: true,
      repositoryIds: [body.repositoryId],
      timeout: 300,
      failureStrategy: 'abort',
    };
    const deployStage: PipelineStage = {
      id: `s${++stageIdCounter}`,
      name: `部署 ${body.repositoryId}`,
      type: 'deploy',
      status: 'pending',
      order: 1,
      enabled: true,
      repositoryIds: [body.repositoryId],
      targetHosts: body.targetHosts,
      rollbackOnFail: true,
      timeout: 300,
      failureStrategy: 'abort',
    };
    const quickStages = [buildStage, deployStage];
    mutableStages = quickStages;
    return HttpResponse.json({ ...mockPipeline, stages: quickStages, status: 'pending' }, { status: 201 });
  }),

  http.get('/api/projects/:pid/pipelines', () => {
    return HttpResponse.json([{ ...mockPipeline, stages: mutableStages }]);
  }),

  http.post('/api/projects/:pid/pipelines', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...mockPipeline, ...body, id: 'p-new' }, { status: 201 });
  }),

  http.post('/api/pipelines/:id/execute', async () => {
    return HttpResponse.json({ ...mockPipeline, status: 'running', stages: mutableStages });
  }),

  http.post('/api/pipelines/:id/stages/:sid/approve', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Add stage
  http.post('/api/pipelines/:id/stages', async ({ request }) => {
    const url = new URL(request.url);
    if (url.pathname.endsWith('/clone')) return undefined as never;

    const body = await request.json() as Partial<PipelineStage>;
    const newStage: PipelineStage = {
      ...body,
      id: `s${++stageIdCounter}`,
      name: body.name || '新阶段',
      type: body.type || 'build',
      status: 'pending',
      order: mutableStages.length,
      enabled: body.enabled ?? true,
    };
    mutableStages.push(newStage);
    return HttpResponse.json(newStage, { status: 201 });
  }),

  // Clone stage
  http.post('/api/pipelines/:id/stages/:sid/clone', ({ params }) => {
    const source = mutableStages.find((s) => s.id === params.sid);
    if (!source) return new HttpResponse(null, { status: 404 });
    const cloned: PipelineStage = {
      ...source,
      id: `s${++stageIdCounter}`,
      name: `${source.name} (副本)`,
      status: 'pending',
      order: mutableStages.length,
      startedAt: undefined,
      finishedAt: undefined,
      retryAttempt: undefined,
      errorMessage: undefined,
      errorType: undefined,
      duration: undefined,
      log: undefined,
    };
    mutableStages.push(cloned);
    return HttpResponse.json(cloned, { status: 201 });
  }),

  // Update stage
  http.put('/api/pipelines/:id/stages/:sid', async ({ params, request }) => {
    const body = await request.json() as Partial<PipelineStage>;
    const idx = mutableStages.findIndex((s) => s.id === params.sid);
    if (idx === -1) return new HttpResponse(null, { status: 404 });
    mutableStages[idx] = { ...mutableStages[idx], ...body };
    return HttpResponse.json(mutableStages[idx]);
  }),

  // Remove stage
  http.delete('/api/pipelines/:id/stages/:sid', ({ params }) => {
    mutableStages = mutableStages.filter((s) => s.id !== params.sid);
    mutableStages.forEach((s, i) => (s.order = i));
    return new HttpResponse(null, { status: 204 });
  }),

  // Reorder stages
  http.put('/api/pipelines/:id/stages/reorder', async ({ request }) => {
    const body = await request.json() as { stageIds: string[] };
    const reordered: PipelineStage[] = [];
    body.stageIds.forEach((id, idx) => {
      const stage = mutableStages.find((s) => s.id === id);
      if (stage) {
        stage.order = idx;
        reordered.push(stage);
      }
    });
    mutableStages = reordered;
    return HttpResponse.json(mutableStages);
  }),

  // Apply template
  http.post('/api/pipelines/:id/apply-template', async ({ request }) => {
    const body = await request.json() as { templateId: string };
    const template = mockPipelineTemplates.find((t) => t.id === body.templateId);
    if (!template) return new HttpResponse(null, { status: 404 });
    mutableStages = template.stages.map((s, i) => ({
      ...s,
      id: `s${++stageIdCounter}`,
      status: 'pending' as const,
      order: i,
    }));
    return HttpResponse.json(mutableStages);
  }),

  // Clone pipeline
  http.post('/api/pipelines/:id/clone', () => {
    const clonedPipeline: Pipeline = {
      ...mockPipeline,
      id: `p-clone-${Date.now()}`,
      name: `${mockPipeline.name} (副本)`,
      status: 'pending',
      stages: mutableStages.map((s) => ({
        ...s,
        id: `s${++stageIdCounter}`,
        status: 'pending' as const,
      })),
    };
    return HttpResponse.json(clonedPipeline, { status: 201 });
  }),

  // Export pipeline
  http.get('/api/pipelines/:id/export', () => {
    const exportData: PipelineExportData = {
      version: '1.0',
      name: mockPipeline.name,
      environment: mockPipeline.environment,
      exportedAt: new Date().toISOString(),
      stages: mutableStages.map(({ id, status, duration, log, startedAt, finishedAt, retryAttempt, errorMessage, errorType, ...rest }) => rest),
    };
    return HttpResponse.json(exportData);
  }),

  // Import pipeline
  http.post('/api/pipelines/:id/import', async ({ request }) => {
    const body = await request.json() as PipelineExportData;
    mutableStages = body.stages.map((s, i) => ({
      ...s,
      id: `s${++stageIdCounter}`,
      status: 'pending' as const,
      order: i,
    }));
    return HttpResponse.json(mutableStages);
  }),

  // Preflight check
  http.post('/api/pipelines/:id/preflight', () => {
    const errors: { stageId: string; stageName: string; field: string; message: string }[] = [];
    const warnings: { stageId: string; stageName: string; message: string }[] = [];

    mutableStages.filter((s) => s.enabled !== false).forEach((stage) => {
      if (stage.type === 'build' && (!stage.repositoryIds || stage.repositoryIds.length === 0)) {
        errors.push({ stageId: stage.id, stageName: stage.name, field: 'repositoryIds', message: '构建阶段必须关联仓库' });
      }
      if (stage.type === 'deploy' && (!stage.targetHosts || stage.targetHosts.length === 0)) {
        errors.push({ stageId: stage.id, stageName: stage.name, field: 'targetHosts', message: '部署阶段必须指定目标主机' });
      }
      if (stage.type === 'approval' && (!stage.approvers || stage.approvers.length === 0)) {
        errors.push({ stageId: stage.id, stageName: stage.name, field: 'approvers', message: '审批阶段必须指定审批人' });
      }
      if (stage.type === 'nginx_config' && !stage.nginxHostId) {
        errors.push({ stageId: stage.id, stageName: stage.name, field: 'nginxHostId', message: 'Nginx配置阶段必须指定Nginx主机' });
      }
      if (stage.type === 'prod_migration' && !stage.targetEnvironment) {
        errors.push({ stageId: stage.id, stageName: stage.name, field: 'targetEnvironment', message: '生产迁移阶段必须指定目标环境' });
      }
      if (stage.dependsOn) {
        stage.dependsOn.forEach((depId) => {
          if (!mutableStages.find((s) => s.id === depId)) {
            errors.push({ stageId: stage.id, stageName: stage.name, field: 'dependsOn', message: `依赖的阶段 ${depId} 不存在` });
          }
        });
      }
      if (stage.type === 'deploy' && !stage.rollbackOnFail) {
        warnings.push({ stageId: stage.id, stageName: stage.name, message: '部署阶段未启用自动回滚' });
      }
      if (!stage.timeout) {
        warnings.push({ stageId: stage.id, stageName: stage.name, message: '未设置超时时间' });
      }
    });

    return HttpResponse.json({ valid: errors.length === 0, errors, warnings });
  }),

  // Intervene
  http.post('/api/pipelines/:id/intervene', async ({ request }) => {
    const action = await request.json() as InterventionAction;
    switch (action.type) {
      case 'retry': {
        const stage = mutableStages.find((s) => s.id === action.stageId);
        if (stage) {
          stage.status = 'running';
          stage.retryAttempt = (stage.retryAttempt || 0) + 1;
          stage.errorMessage = undefined;
          stage.errorType = undefined;
        }
        break;
      }
      case 'skip': {
        const stage = mutableStages.find((s) => s.id === action.stageId);
        if (stage) stage.status = 'skipped';
        break;
      }
      case 'abort': {
        mutableStages.forEach((s) => {
          if (s.status === 'running' || s.status === 'pending') {
            s.status = 'failed';
          }
        });
        break;
      }
      case 'force_continue': {
        const stage = mutableStages.find((s) => s.id === action.stageId);
        if (stage) stage.status = 'skipped';
        const nextPending = mutableStages.find((s) => s.status === 'pending');
        if (nextPending) nextPending.status = 'running';
        break;
      }
      case 'rollback': {
        const stage = mutableStages.find((s) => s.id === action.stageId);
        if (stage) stage.status = 'running';
        break;
      }
    }
    return HttpResponse.json(mutableStages);
  }),

  // Execute selective
  http.post('/api/pipelines/:id/execute-selective', async ({ request }) => {
    const body = await request.json() as { stageIds: string[] };
    mutableStages.forEach((s) => {
      if (body.stageIds.includes(s.id)) {
        s.status = 'pending';
      } else {
        s.status = 'skipped';
      }
    });
    const firstSelected = mutableStages.find((s) => body.stageIds.includes(s.id));
    if (firstSelected) firstSelected.status = 'running';
    return HttpResponse.json({ ...mockPipeline, status: 'running', stages: mutableStages });
  }),

  // Rollback history
  http.get('/api/pipelines/:id/rollback-history', () => {
    return HttpResponse.json(mockRollbackHistory);
  }),
];

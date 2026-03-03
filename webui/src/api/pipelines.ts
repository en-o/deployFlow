import { client } from './client';
import type { Pipeline, PipelineStage, StageTemplate, PipelineTemplate, PipelineExportData, PreflightCheckResult, InterventionAction } from '@/types';

export const pipelineApi = {
  list(projectId: string): Promise<Pipeline[]> {
    return client.get(`/projects/${projectId}/pipelines`);
  },
  create(projectId: string, data: Partial<Pipeline>): Promise<Pipeline> {
    return client.post(`/projects/${projectId}/pipelines`, data);
  },
  execute(id: string, params?: { scope?: 'full' | 'selective'; repositoryIds?: string[] }): Promise<Pipeline> {
    return client.post(`/pipelines/${id}/execute`, params);
  },
  approve(pipelineId: string, stageId: string): Promise<void> {
    return client.post(`/pipelines/${pipelineId}/stages/${stageId}/approve`);
  },
  getStageTemplates(): Promise<StageTemplate[]> {
    return client.get('/pipelines/stage-templates');
  },
  addStage(pipelineId: string, stage: Partial<PipelineStage>): Promise<PipelineStage> {
    return client.post(`/pipelines/${pipelineId}/stages`, stage);
  },
  updateStage(pipelineId: string, stageId: string, data: Partial<PipelineStage>): Promise<PipelineStage> {
    return client.put(`/pipelines/${pipelineId}/stages/${stageId}`, data);
  },
  removeStage(pipelineId: string, stageId: string): Promise<void> {
    return client.delete(`/pipelines/${pipelineId}/stages/${stageId}`);
  },
  reorderStages(pipelineId: string, stageIds: string[]): Promise<PipelineStage[]> {
    return client.put(`/pipelines/${pipelineId}/stages/reorder`, { stageIds });
  },

  // ---- Templates & Import/Export ----
  getPipelineTemplates(): Promise<PipelineTemplate[]> {
    return client.get('/pipelines/templates');
  },
  applyTemplate(pipelineId: string, templateId: string): Promise<PipelineStage[]> {
    return client.post(`/pipelines/${pipelineId}/apply-template`, { templateId });
  },
  clonePipeline(pipelineId: string): Promise<Pipeline> {
    return client.post(`/pipelines/${pipelineId}/clone`);
  },
  exportPipeline(pipelineId: string): Promise<PipelineExportData> {
    return client.get(`/pipelines/${pipelineId}/export`);
  },
  importPipeline(pipelineId: string, data: PipelineExportData): Promise<PipelineStage[]> {
    return client.post(`/pipelines/${pipelineId}/import`, data);
  },
  cloneStage(pipelineId: string, stageId: string): Promise<PipelineStage> {
    return client.post(`/pipelines/${pipelineId}/stages/${stageId}/clone`);
  },
  preflight(pipelineId: string): Promise<PreflightCheckResult> {
    return client.post(`/pipelines/${pipelineId}/preflight`);
  },
  intervene(pipelineId: string, action: InterventionAction): Promise<PipelineStage[]> {
    return client.post(`/pipelines/${pipelineId}/intervene`, action);
  },
  quickDeploy(request: { repositoryId: string; branch: string; targetHosts: string[] }): Promise<Pipeline> {
    return client.post('/pipelines/quick-deploy', request);
  },
  executeSelective(pipelineId: string, stageIds: string[]): Promise<Pipeline> {
    return client.post(`/pipelines/${pipelineId}/execute-selective`, { stageIds });
  },
  getRollbackHistory(pipelineId: string): Promise<{ id: string; stageId: string; stageName: string; rolledBackAt: string; previousVersion: string; rollbackCommand: string; status: 'success' | 'failed' }[]> {
    return client.get(`/pipelines/${pipelineId}/rollback-history`);
  },
};

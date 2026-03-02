import { client } from './client';
import type { Pipeline } from '@/types';

export const pipelineApi = {
  list(projectId: string): Promise<Pipeline[]> {
    return client.get(`/projects/${projectId}/pipelines`);
  },
  create(projectId: string, data: Partial<Pipeline>): Promise<Pipeline> {
    return client.post(`/projects/${projectId}/pipelines`, data);
  },
  execute(id: string): Promise<Pipeline> {
    return client.post(`/pipelines/${id}/execute`);
  },
  approve(pipelineId: string, stageId: string): Promise<void> {
    return client.post(`/pipelines/${pipelineId}/stages/${stageId}/approve`);
  },
};

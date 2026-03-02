import { http, HttpResponse } from 'msw';
import { mockPipelineStages } from '../data/pipelines';
import type { Pipeline } from '@/types';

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
  http.get('/api/projects/:pid/pipelines', () => {
    return HttpResponse.json([mockPipeline]);
  }),

  http.post('/api/projects/:pid/pipelines', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...mockPipeline, ...body, id: 'p-new' }, { status: 201 });
  }),

  http.post('/api/pipelines/:id/execute', () => {
    return HttpResponse.json({ ...mockPipeline, status: 'running' });
  }),

  http.post('/api/pipelines/:id/stages/:sid/approve', () => {
    return new HttpResponse(null, { status: 204 });
  }),
];

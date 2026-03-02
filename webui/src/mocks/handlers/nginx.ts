import { http, HttpResponse } from 'msw';
import { mockNginxConfigs } from '../data/nginx';

export const nginxHandlers = [
  http.get('/api/projects/:pid/nginx', () => {
    return HttpResponse.json(mockNginxConfigs);
  }),

  http.post('/api/projects/:pid/nginx', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...body, id: String(mockNginxConfigs.length + 1) }, { status: 201 });
  }),

  http.put('/api/nginx/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const config = mockNginxConfigs.find((c) => c.id === params.id);
    if (!config) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...config, ...body });
  }),

  http.post('/api/nginx/:id/push', () => {
    return new HttpResponse(null, { status: 204 });
  }),
];

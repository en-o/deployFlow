import { http, HttpResponse } from 'msw';
import { mockEnvVars } from '../data/env-variables';

export const envVariableHandlers = [
  http.get('/api/env-variables', () => {
    return HttpResponse.json(mockEnvVars);
  }),

  http.post('/api/env-variables', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...body, id: String(mockEnvVars.length + 1) }, { status: 201 });
  }),

  http.put('/api/env-variables/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const envVar = mockEnvVars.find((v) => v.id === params.id);
    if (!envVar) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...envVar, ...body });
  }),

  http.delete('/api/env-variables/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),
];

import { http, HttpResponse } from 'msw';
import { mockHosts } from '../data/hosts';
import type { HostToolConfig } from '@/types';

export const hostHandlers = [
  http.get('/api/hosts', () => {
    return HttpResponse.json(mockHosts);
  }),

  http.get('/api/hosts/stats', () => {
    return HttpResponse.json({
      total: mockHosts.length,
      online: mockHosts.filter((h) => h.status === 'online').length,
      offline: mockHosts.filter((h) => h.status === 'offline').length,
      linux: mockHosts.filter((h) => h.osType === 'Linux').length,
      windows: mockHosts.filter((h) => h.osType === 'Windows').length,
    });
  }),

  http.get('/api/hosts/:id', ({ params }) => {
    const host = mockHosts.find((h) => h.id === params.id);
    if (!host) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(host);
  }),

  http.post('/api/hosts', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    const newHost = { ...body, id: String(mockHosts.length + 1) };
    return HttpResponse.json(newHost, { status: 201 });
  }),

  http.put('/api/hosts/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const host = mockHosts.find((h) => h.id === params.id);
    if (!host) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...host, ...body });
  }),

  http.put('/api/hosts/:id/tools', async ({ params, request }) => {
    const body = await request.json() as HostToolConfig;
    const host = mockHosts.find((h) => h.id === params.id);
    if (!host) return new HttpResponse(null, { status: 404 });
    host.toolConfig = body;
    return HttpResponse.json({ ...host, toolConfig: body });
  }),

  http.delete('/api/hosts/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),
];

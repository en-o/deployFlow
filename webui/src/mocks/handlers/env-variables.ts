import { http, HttpResponse } from 'msw';
import { mockEnvVars } from '../data/env-variables';

export const envVariableHandlers = [
  http.get('/api/env-variables', ({ request }) => {
    const url = new URL(request.url);
    const scope = url.searchParams.get('scope');
    const envType = url.searchParams.get('envType');
    const projectId = url.searchParams.get('projectId');

    let filtered = [...mockEnvVars];
    if (scope) filtered = filtered.filter((v) => v.scope === scope);
    if (envType && envType !== 'all') filtered = filtered.filter((v) => v.envType === 'all' || v.envType === envType);
    if (projectId) filtered = filtered.filter((v) => v.scope === 'global' || v.scopeId === projectId);

    return HttpResponse.json(filtered);
  }),

  http.get('/api/env-variables/global', () => {
    const globals = mockEnvVars.filter((v) => v.scope === 'global');
    return HttpResponse.json(globals);
  }),

  http.post('/api/env-variables/global', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    const newVar = { ...body, id: `g-${Date.now()}`, scope: 'global' };
    return HttpResponse.json(newVar, { status: 201 });
  }),

  http.put('/api/env-variables/global/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const envVar = mockEnvVars.find((v) => v.id === params.id);
    if (!envVar) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...envVar, ...body });
  }),

  http.delete('/api/env-variables/global/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/projects/:pid/env-variables/merged', ({ params, request }) => {
    const url = new URL(request.url);
    const envType = url.searchParams.get('envType');
    const projectId = params.pid as string;

    const globals = mockEnvVars.filter((v) => v.scope === 'global');
    const projectVars = mockEnvVars.filter((v) => v.scope === 'project' && v.scopeId === projectId);

    // Merge: project vars override globals with same key
    const merged = [...globals];
    for (const pVar of projectVars) {
      const globalIdx = merged.findIndex((g) => g.key === pVar.key && g.scope === 'global');
      if (globalIdx !== -1) {
        // Mark the global as overridden
        merged[globalIdx] = { ...merged[globalIdx], isOverridden: true };
        merged.push({ ...pVar, inheritedFrom: merged[globalIdx].id });
      } else {
        merged.push(pVar);
      }
    }

    let filtered = merged;
    if (envType && envType !== 'all') filtered = filtered.filter((v) => v.envType === 'all' || v.envType === envType);

    return HttpResponse.json(filtered);
  }),

  http.post('/api/env-variables', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...body, id: `env-${Date.now()}` }, { status: 201 });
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

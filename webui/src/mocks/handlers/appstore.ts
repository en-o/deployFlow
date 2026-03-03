import { http, HttpResponse } from 'msw';
import { mockAppStoreItems, mockInstalledApps, mockProjectTemplates } from '../data/appstore';

export const appStoreHandlers = [
  http.get('/api/appstore/items', ({ request }) => {
    const url = new URL(request.url);
    const storeType = url.searchParams.get('storeType');
    const category = url.searchParams.get('category');

    let items = [...mockAppStoreItems];
    if (storeType) items = items.filter((i) => i.storeType === storeType);
    if (category) items = items.filter((i) => i.category === category);

    return HttpResponse.json(items);
  }),

  http.get('/api/appstore/installed', () => {
    return HttpResponse.json(mockInstalledApps);
  }),

  http.post('/api/appstore/install', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    const hostIds = (body.hostIds as string[]) || [body.hostId as string];
    return HttpResponse.json({
      id: 'i-new',
      ...body,
      hostId: hostIds[0] || '',
      hostIds,
      status: 'running',
      createdAt: new Date().toISOString().split('T')[0],
    }, { status: 201 });
  }),

  http.delete('/api/appstore/installed/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Publish from repository
  http.post('/api/appstore/publish-repository', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({
      id: `biz-${Date.now()}`,
      ...body,
      storeType: 'business',
      category: 'business_service',
      composeYaml: '',
      defaultEnv: [],
      ports: [],
      volumes: [],
      installGuide: '',
    }, { status: 201 });
  }),

  // Project templates
  http.get('/api/appstore/templates', () => {
    return HttpResponse.json(mockProjectTemplates);
  }),

  http.post('/api/appstore/templates', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({
      id: `tpl-${Date.now()}`,
      ...body,
      publishedAt: new Date().toISOString().split('T')[0],
      downloads: 0,
    }, { status: 201 });
  }),

  http.post('/api/appstore/templates/:id/create-project', () => {
    return HttpResponse.json({ projectId: `proj-${Date.now()}` }, { status: 201 });
  }),
];

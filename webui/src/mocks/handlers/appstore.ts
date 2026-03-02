import { http, HttpResponse } from 'msw';
import { mockAppStoreItems, mockInstalledApps } from '../data/appstore';

export const appStoreHandlers = [
  http.get('/api/appstore/items', () => {
    return HttpResponse.json(mockAppStoreItems);
  }),

  http.get('/api/appstore/installed', () => {
    return HttpResponse.json(mockInstalledApps);
  }),

  http.post('/api/appstore/install', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({
      id: 'i-new',
      ...body,
      status: 'running',
      createdAt: new Date().toISOString().split('T')[0],
    }, { status: 201 });
  }),

  http.delete('/api/appstore/installed/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),
];

import { http, HttpResponse } from 'msw';
import { mockTestCases, mockTestSuites, mockRecordings, mockApifoxConfig } from '../data/tests';

export const testHandlers = [
  http.get('/api/projects/:pid/tests/cases', () => {
    return HttpResponse.json(mockTestCases);
  }),

  http.post('/api/projects/:pid/tests/cases', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...body, id: String(mockTestCases.length + 1), source: 'manual' }, { status: 201 });
  }),

  http.post('/api/tests/cases/:id/run', ({ params }) => {
    const tc = mockTestCases.find((t) => t.id === params.id);
    if (!tc) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...tc, status: 'running' });
  }),

  http.get('/api/projects/:pid/tests/suites', () => {
    return HttpResponse.json(mockTestSuites);
  }),

  http.post('/api/projects/:pid/tests/suites/:suiteId/run', ({ params }) => {
    const suite = mockTestSuites.find((s) => s.id === params.suiteId);
    if (!suite) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...suite, status: 'running', lastRun: '进行中' });
  }),

  http.get('/api/projects/:pid/tests/recordings', () => {
    return HttpResponse.json(mockRecordings);
  }),

  // Apifox integration
  http.get('/api/projects/:pid/tests/apifox-config', () => {
    return HttpResponse.json(mockApifoxConfig);
  }),

  http.put('/api/projects/:pid/tests/apifox-config', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...mockApifoxConfig, ...body });
  }),

  http.post('/api/projects/:pid/tests/apifox-sync', () => {
    const syncedCases = mockTestCases.filter((c) => c.source === 'apifox').map((c) => ({
      ...c,
      lastRun: '刚刚同步',
    }));
    const syncedSuites = mockTestSuites.filter((s) => s.source === 'apifox');
    return HttpResponse.json({ cases: syncedCases, suites: syncedSuites });
  }),
];

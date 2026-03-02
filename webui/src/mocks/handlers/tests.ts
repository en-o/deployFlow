import { http, HttpResponse } from 'msw';
import { mockTestCases, mockTestSuites, mockRecordings } from '../data/tests';

export const testHandlers = [
  http.get('/api/projects/:pid/tests/cases', () => {
    return HttpResponse.json(mockTestCases);
  }),

  http.post('/api/projects/:pid/tests/cases', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...body, id: String(mockTestCases.length + 1) }, { status: 201 });
  }),

  http.post('/api/tests/cases/:id/run', ({ params }) => {
    const tc = mockTestCases.find((t) => t.id === params.id);
    if (!tc) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...tc, status: 'running' });
  }),

  http.get('/api/projects/:pid/tests/suites', () => {
    return HttpResponse.json(mockTestSuites);
  }),

  http.get('/api/projects/:pid/tests/recordings', () => {
    return HttpResponse.json(mockRecordings);
  }),
];

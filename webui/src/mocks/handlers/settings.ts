import { http, HttpResponse } from 'msw';
import { mockSettings } from '../data/settings';

let currentSettings = { ...mockSettings };

export const settingsHandlers = [
  http.get('/api/settings', () => {
    return HttpResponse.json(currentSettings);
  }),

  http.put('/api/settings', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    currentSettings = { ...currentSettings, ...body };
    return HttpResponse.json(currentSettings);
  }),
];

import { http, HttpResponse } from 'msw';
import { mockProjects } from '../data/projects';

export const projectHandlers = [
  http.get('/api/projects', () => {
    return HttpResponse.json(mockProjects);
  }),

  http.get('/api/projects/:id', ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.id);
    if (!project) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(project);
  }),

  http.post('/api/projects', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    const newProject = { ...body, id: String(mockProjects.length + 1) };
    return HttpResponse.json(newProject, { status: 201 });
  }),

  http.put('/api/projects/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const project = mockProjects.find((p) => p.id === params.id);
    if (!project) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...project, ...body });
  }),

  http.delete('/api/projects/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),
];

import { http, HttpResponse } from 'msw';
import { mockProjects } from '../data/projects';
import { mockHosts } from '../data/hosts';
import type { ProjectHostAssignment } from '@/types';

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

  // Project host management
  http.get('/api/projects/:pid/hosts', ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.pid);
    if (!project) return new HttpResponse(null, { status: 404 });
    const hostsWithRoles = project.hosts.map((assignment) => {
      const host = mockHosts.find((h) => h.id === assignment.hostId);
      if (!host) return null;
      return { ...host, role: assignment.role };
    }).filter(Boolean);
    return HttpResponse.json(hostsWithRoles);
  }),

  http.post('/api/projects/:pid/hosts', async ({ params, request }) => {
    const project = mockProjects.find((p) => p.id === params.pid);
    if (!project) return new HttpResponse(null, { status: 404 });
    const body = await request.json() as { hostId: string; role: ProjectHostAssignment['role'] };
    const assignment: ProjectHostAssignment = {
      hostId: body.hostId,
      role: body.role,
      assignedAt: new Date().toISOString().split('T')[0],
    };
    project.hosts.push(assignment);
    return HttpResponse.json(assignment, { status: 201 });
  }),

  http.delete('/api/projects/:pid/hosts/:hid', ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.pid);
    if (!project) return new HttpResponse(null, { status: 404 });
    project.hosts = project.hosts.filter((h) => h.hostId !== params.hid);
    return new HttpResponse(null, { status: 204 });
  }),

  // Repository independent build/deploy/test
  http.post('/api/projects/:pid/repositories/:rid/build', ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.pid);
    if (!project) return new HttpResponse(null, { status: 404 });
    const repo = project.repositories.find((r) => r.id === params.rid);
    if (!repo) return new HttpResponse(null, { status: 404 });
    repo.lastBuildStatus = 'building';
    repo.lastBuildAt = new Date().toISOString();
    return HttpResponse.json({ status: 'building', version: `${project.version}-${Date.now().toString(36)}` });
  }),

  http.post('/api/projects/:pid/repositories/:rid/deploy', ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.pid);
    if (!project) return new HttpResponse(null, { status: 404 });
    const repo = project.repositories.find((r) => r.id === params.rid);
    if (!repo) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ status: 'deploying' });
  }),

  http.post('/api/projects/:pid/repositories/:rid/test', ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.pid);
    if (!project) return new HttpResponse(null, { status: 404 });
    const repo = project.repositories.find((r) => r.id === params.rid);
    if (!repo) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ status: 'passed', results: '12 tests passed, 0 failed' });
  }),
];

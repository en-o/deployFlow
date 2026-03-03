import { http, HttpResponse } from 'msw';
import { mockNginxConfigs } from '../data/nginx';
import { mockHosts } from '../data/hosts';
import { mockProjects } from '../data/projects';

export const nginxHandlers = [
  http.get('/api/projects/:pid/nginx', () => {
    return HttpResponse.json(mockNginxConfigs);
  }),

  http.post('/api/projects/:pid/nginx', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...body, id: String(mockNginxConfigs.length + 1) }, { status: 201 });
  }),

  http.put('/api/nginx/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const config = mockNginxConfigs.find((c) => c.id === params.id);
    if (!config) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...config, ...body });
  }),

  http.post('/api/nginx/:id/push', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('/api/nginx/:id/reload', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('/api/nginx/:id/validate', () => {
    return HttpResponse.json({ valid: true });
  }),

  // List nginx-capable hosts for a project
  http.get('/api/projects/:pid/nginx-hosts', ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.pid);
    if (!project) return new HttpResponse(null, { status: 404 });
    const projectHostIds = project.hosts.map((h) => h.hostId);
    const nginxHosts = mockHosts.filter(
      (h) => projectHostIds.includes(h.id) && h.toolConfig.nginx.installed
    );
    return HttpResponse.json(nginxHosts);
  }),

  // Generate nginx config from repository
  http.post('/api/nginx/generate-config', async ({ request }) => {
    const body = await request.json() as { repositoryId: string; domain: string; type: string; nginxHostId: string };
    const config = body.type === 'upstream'
      ? `upstream backend {\n    server 127.0.0.1:8080;\n}\n\nserver {\n    listen 80;\n    server_name ${body.domain};\n\n    location / {\n        proxy_pass http://backend;\n    }\n}`
      : `server {\n    listen 80;\n    server_name ${body.domain};\n    root /var/www/${body.repositoryId};\n    index index.html;\n\n    location / {\n        try_files $uri $uri/ /index.html;\n    }\n}`;
    return HttpResponse.json({ config });
  }),
];

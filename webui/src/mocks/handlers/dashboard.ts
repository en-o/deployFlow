import { http, HttpResponse } from 'msw';
import { mockProjects } from '../data/projects';
import { mockHosts } from '../data/hosts';

export const dashboardHandlers = [
  http.get('/api/dashboard/stats', () => {
    return HttpResponse.json({
      totalProjects: mockProjects.length,
      runningProjects: mockProjects.filter((p) => p.status === 'running').length,
      pendingProjects: mockProjects.filter((p) => p.status === 'pending').length,
      errorProjects: mockProjects.filter((p) => p.status === 'error').length,
      totalHosts: mockHosts.length,
      onlineHosts: mockHosts.filter((h) => h.status === 'online').length,
      recentDeployments: 12,
      healthPercentage: 95,
    });
  }),
];

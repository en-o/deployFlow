import { client } from './client';
import type { Project, Host, ProjectHostAssignment } from '@/types';

export const projectApi = {
  list(): Promise<Project[]> {
    return client.get('/projects');
  },
  get(id: string): Promise<Project> {
    return client.get(`/projects/${id}`);
  },
  create(data: Partial<Project>): Promise<Project> {
    return client.post('/projects', data);
  },
  update(id: string, data: Partial<Project>): Promise<Project> {
    return client.put(`/projects/${id}`, data);
  },
  delete(id: string): Promise<void> {
    return client.delete(`/projects/${id}`);
  },

  // Project host management
  listProjectHosts(projectId: string): Promise<(Host & { role: string })[]> {
    return client.get(`/projects/${projectId}/hosts`);
  },
  assignHost(projectId: string, data: { hostId: string; role: ProjectHostAssignment['role'] }): Promise<ProjectHostAssignment> {
    return client.post(`/projects/${projectId}/hosts`, data);
  },
  removeHost(projectId: string, hostId: string): Promise<void> {
    return client.delete(`/projects/${projectId}/hosts/${hostId}`);
  },

  // Repository independent build/deploy/test
  buildRepository(projectId: string, repoId: string, params?: { branch?: string }): Promise<{ status: string; version: string }> {
    return client.post(`/projects/${projectId}/repositories/${repoId}/build`, params);
  },
  deployRepository(projectId: string, repoId: string, params?: { targetHosts?: string[] }): Promise<{ status: string }> {
    return client.post(`/projects/${projectId}/repositories/${repoId}/deploy`, params);
  },
  testRepository(projectId: string, repoId: string): Promise<{ status: string; results: string }> {
    return client.post(`/projects/${projectId}/repositories/${repoId}/test`);
  },
};

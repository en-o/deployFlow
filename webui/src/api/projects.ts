import { client } from './client';
import type { Project } from '@/types';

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
};

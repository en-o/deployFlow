import { client } from './client';
import type { NginxConfig } from '@/types';

export const nginxApi = {
  list(projectId: string): Promise<NginxConfig[]> {
    return client.get(`/projects/${projectId}/nginx`);
  },
  create(projectId: string, data: Partial<NginxConfig>): Promise<NginxConfig> {
    return client.post(`/projects/${projectId}/nginx`, data);
  },
  update(id: string, data: Partial<NginxConfig>): Promise<NginxConfig> {
    return client.put(`/nginx/${id}`, data);
  },
  push(id: string): Promise<void> {
    return client.post(`/nginx/${id}/push`);
  },
};

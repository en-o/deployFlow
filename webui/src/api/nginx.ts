import { client } from './client';
import type { NginxConfig, Host } from '@/types';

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
  reload(id: string): Promise<void> {
    return client.post(`/nginx/${id}/reload`);
  },
  validate(id: string): Promise<{ valid: boolean; errors?: string[] }> {
    return client.post(`/nginx/${id}/validate`);
  },
  listNginxHosts(projectId: string): Promise<Host[]> {
    return client.get(`/projects/${projectId}/nginx-hosts`);
  },
  generateConfig(data: { repositoryId: string; domain: string; type: string; nginxHostId: string }): Promise<{ config: string }> {
    return client.post('/nginx/generate-config', data);
  },
};

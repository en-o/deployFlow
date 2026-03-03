import { client } from './client';
import type { EnvVariable } from '@/types';

export const envVariableApi = {
  list(params?: { scope?: string; envType?: string; projectId?: string }): Promise<EnvVariable[]> {
    const query = new URLSearchParams();
    if (params?.scope) query.set('scope', params.scope);
    if (params?.envType) query.set('envType', params.envType);
    if (params?.projectId) query.set('projectId', params.projectId);
    const qs = query.toString();
    return client.get(`/env-variables${qs ? `?${qs}` : ''}`);
  },
  create(data: Partial<EnvVariable>): Promise<EnvVariable> {
    return client.post('/env-variables', data);
  },
  update(id: string, data: Partial<EnvVariable>): Promise<EnvVariable> {
    return client.put(`/env-variables/${id}`, data);
  },
  delete(id: string): Promise<void> {
    return client.delete(`/env-variables/${id}`);
  },

  // Global variables
  listGlobal(): Promise<EnvVariable[]> {
    return client.get('/env-variables/global');
  },
  createGlobal(data: Partial<EnvVariable>): Promise<EnvVariable> {
    return client.post('/env-variables/global', data);
  },
  updateGlobal(id: string, data: Partial<EnvVariable>): Promise<EnvVariable> {
    return client.put(`/env-variables/global/${id}`, data);
  },
  deleteGlobal(id: string): Promise<void> {
    return client.delete(`/env-variables/global/${id}`);
  },

  // Merged view (global + project with overrides)
  listMerged(projectId: string, params?: { envType?: string }): Promise<EnvVariable[]> {
    const query = new URLSearchParams();
    if (params?.envType) query.set('envType', params.envType);
    const qs = query.toString();
    return client.get(`/projects/${projectId}/env-variables/merged${qs ? `?${qs}` : ''}`);
  },
};

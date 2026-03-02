import { client } from './client';
import type { EnvVariable } from '@/types';

export const envVariableApi = {
  list(params?: { scope?: string; envType?: string }): Promise<EnvVariable[]> {
    const query = new URLSearchParams();
    if (params?.scope) query.set('scope', params.scope);
    if (params?.envType) query.set('envType', params.envType);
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
};

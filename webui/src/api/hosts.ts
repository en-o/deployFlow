import { client } from './client';
import type { Host, HostStats, HostToolConfig } from '@/types';

export const hostApi = {
  list(): Promise<Host[]> {
    return client.get('/hosts');
  },
  get(id: string): Promise<Host> {
    return client.get(`/hosts/${id}`);
  },
  create(data: Partial<Host>): Promise<Host> {
    return client.post('/hosts', data);
  },
  update(id: string, data: Partial<Host>): Promise<Host> {
    return client.put(`/hosts/${id}`, data);
  },
  delete(id: string): Promise<void> {
    return client.delete(`/hosts/${id}`);
  },
  stats(): Promise<HostStats> {
    return client.get('/hosts/stats');
  },
  updateTools(id: string, config: HostToolConfig): Promise<Host> {
    return client.put(`/hosts/${id}/tools`, config);
  },
};

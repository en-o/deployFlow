import { client } from './client';
import type { GlobalSettings } from '@/types';

export const settingsApi = {
  get(): Promise<GlobalSettings> {
    return client.get('/settings');
  },
  update(data: Partial<GlobalSettings>): Promise<GlobalSettings> {
    return client.put('/settings', data);
  },
};

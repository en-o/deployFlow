import { client } from './client';
import type { AppStoreItem, InstalledApp } from '@/types';

export const appStoreApi = {
  listItems(): Promise<AppStoreItem[]> {
    return client.get('/appstore/items');
  },
  install(data: { appId: string; hostId: string; env: Record<string, string>; ports: { container: number; host: number }[] }): Promise<InstalledApp> {
    return client.post('/appstore/install', data);
  },
  listInstalled(): Promise<InstalledApp[]> {
    return client.get('/appstore/installed');
  },
  uninstall(id: string): Promise<void> {
    return client.delete(`/appstore/installed/${id}`);
  },
};

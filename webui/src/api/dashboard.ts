import { client } from './client';
import type { DashboardStats } from '@/types';

export const dashboardApi = {
  stats(): Promise<DashboardStats> {
    return client.get('/dashboard/stats');
  },
};

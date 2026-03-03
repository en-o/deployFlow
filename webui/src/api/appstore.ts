import { client } from './client';
import type { AppStoreItem, InstalledApp, ProjectTemplate, AppStoreType, AppCategory } from '@/types';

export const appStoreApi = {
  listItems(params?: { storeType?: AppStoreType; category?: AppCategory }): Promise<AppStoreItem[]> {
    const query = new URLSearchParams();
    if (params?.storeType) query.set('storeType', params.storeType);
    if (params?.category) query.set('category', params.category);
    const qs = query.toString();
    return client.get(`/appstore/items${qs ? `?${qs}` : ''}`);
  },
  install(data: { appId: string; hostIds: string[]; env: Record<string, string>; ports: { container: number; host: number }[] }): Promise<InstalledApp> {
    return client.post('/appstore/install', data);
  },
  listInstalled(): Promise<InstalledApp[]> {
    return client.get('/appstore/installed');
  },
  uninstall(id: string): Promise<void> {
    return client.delete(`/appstore/installed/${id}`);
  },

  // Publish from repository
  publishFromRepository(data: { repositoryId: string; projectId: string; name: string; description: string; version: string; dockerImage: string; tags?: string[] }): Promise<AppStoreItem> {
    return client.post('/appstore/publish-repository', data);
  },

  // Project templates
  listTemplates(): Promise<ProjectTemplate[]> {
    return client.get('/appstore/templates');
  },
  publishProjectTemplate(data: { projectId: string; name: string; description: string; composeYaml: string }): Promise<ProjectTemplate> {
    return client.post('/appstore/templates', data);
  },
  createFromTemplate(templateId: string, data: { name: string; description: string }): Promise<{ projectId: string }> {
    return client.post(`/appstore/templates/${templateId}/create-project`, data);
  },
};

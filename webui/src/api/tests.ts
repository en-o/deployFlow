import { client } from './client';
import type { TestCase, TestSuite, TestRecording, ApifoxConfig } from '@/types';

export const testApi = {
  listCases(projectId: string): Promise<TestCase[]> {
    return client.get(`/projects/${projectId}/tests/cases`);
  },
  createCase(projectId: string, data: Partial<TestCase>): Promise<TestCase> {
    return client.post(`/projects/${projectId}/tests/cases`, data);
  },
  runCase(caseId: string): Promise<TestCase> {
    return client.post(`/tests/cases/${caseId}/run`);
  },
  listSuites(projectId: string): Promise<TestSuite[]> {
    return client.get(`/projects/${projectId}/tests/suites`);
  },
  runSuite(projectId: string, suiteId: string): Promise<TestSuite> {
    return client.post(`/projects/${projectId}/tests/suites/${suiteId}/run`);
  },
  listRecordings(projectId: string): Promise<TestRecording[]> {
    return client.get(`/projects/${projectId}/tests/recordings`);
  },

  // Apifox integration
  getApifoxConfig(projectId: string): Promise<ApifoxConfig | null> {
    return client.get(`/projects/${projectId}/tests/apifox-config`);
  },
  updateApifoxConfig(projectId: string, config: Partial<ApifoxConfig>): Promise<ApifoxConfig> {
    return client.put(`/projects/${projectId}/tests/apifox-config`, config);
  },
  syncFromApifox(projectId: string): Promise<{ cases: TestCase[]; suites: TestSuite[] }> {
    return client.post(`/projects/${projectId}/tests/apifox-sync`);
  },
};

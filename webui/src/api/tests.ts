import { client } from './client';
import type { TestCase, TestSuite, TestRecording } from '@/types';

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
  listRecordings(projectId: string): Promise<TestRecording[]> {
    return client.get(`/projects/${projectId}/tests/recordings`);
  },
};

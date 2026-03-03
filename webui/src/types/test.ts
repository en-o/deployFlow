export interface TestCase {
  id: string;
  name: string;
  projectId: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  status: 'pass' | 'fail' | 'running' | 'pending';
  duration?: string;
  lastRun?: string;
  source: 'apifox' | 'manual';
  apifoxId?: string;
  apifoxCollectionId?: string;
}

export interface TestSuite {
  id: string;
  name: string;
  projectId: string;
  count: number;
  status: 'pass' | 'fail' | 'running' | 'pending';
  lastRun: string;
  source: 'apifox' | 'manual';
  apifoxSuiteId?: string;
}

export interface TestRecording {
  id: string;
  name: string;
  projectId: string;
  steps: number;
  date: string;
}

export interface ApifoxConfig {
  projectId: string;
  apiToken: string;
  syncEnabled: boolean;
  lastSyncAt?: string;
  syncInterval?: number;
}

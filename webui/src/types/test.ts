export interface TestCase {
  id: string;
  name: string;
  projectId: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  status: 'pass' | 'fail' | 'running' | 'pending';
  duration?: string;
  lastRun?: string;
}

export interface TestSuite {
  id: string;
  name: string;
  projectId: string;
  count: number;
  status: 'pass' | 'fail' | 'running' | 'pending';
  lastRun: string;
}

export interface TestRecording {
  id: string;
  name: string;
  projectId: string;
  steps: number;
  date: string;
}

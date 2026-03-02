import type { TestCase, TestSuite, TestRecording } from '@/types';

export const mockTestCases: TestCase[] = [
  { id: '1', name: '创建订单接口测试', projectId: '1', method: 'POST', url: '/api/orders', status: 'pass', duration: '45ms', lastRun: '2小时前' },
  { id: '2', name: '用户登录流程', projectId: '1', method: 'POST', url: '/api/auth/login', status: 'fail', duration: '120ms', lastRun: '5分钟前' },
  { id: '3', name: '支付回调通知', projectId: '1', method: 'POST', url: '/api/payment/callback', status: 'pass', duration: '89ms', lastRun: '1天前' },
  { id: '4', name: '库存扣减并发测试', projectId: '1', method: 'POST', url: '/api/inventory/deduct', status: 'pass', duration: '2.3s', lastRun: '3天前' },
];

export const mockTestSuites: TestSuite[] = [
  { id: '1', name: '订单全流程测试', projectId: '1', count: 8, status: 'pass', lastRun: '2小时前' },
  { id: '2', name: '支付安全测试', projectId: '1', count: 12, status: 'running', lastRun: '进行中' },
  { id: '3', name: '回归测试套件', projectId: '1', count: 45, status: 'pending', lastRun: '未运行' },
  { id: '4', name: 'UI自动化套件', projectId: '1', count: 6, status: 'pass', lastRun: '1天前' },
  { id: '5', name: '性能压测套件', projectId: '1', count: 3, status: 'fail', lastRun: 'QPS未达标' },
];

export const mockRecordings: TestRecording[] = [
  { id: '1', name: '登录流程录制', projectId: '1', steps: 12, date: '2024-01-15 14:30' },
  { id: '2', name: '订单创建流程', projectId: '1', steps: 8, date: '2024-01-15 11:20' },
  { id: '3', name: '支付流程完整测试', projectId: '1', steps: 15, date: '2024-01-14 16:45' },
];

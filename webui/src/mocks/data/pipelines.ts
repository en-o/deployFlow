import type { PipelineStage } from '@/types';

export const mockPipelineStages: PipelineStage[] = [
  { id: 's1', name: '环境检查', type: 'env_check', status: 'success', duration: '5s' },
  { id: 's2', name: '构建 order-api', type: 'build', status: 'success', repositoryId: 'r1', duration: '3m 12s' },
  { id: 's3', name: '构建 payment-api', type: 'build', status: 'success', repositoryId: 'r2', duration: '2m 45s' },
  { id: 's4', name: '构建 product-api', type: 'build', status: 'success', repositoryId: 'r3', duration: '2m 30s' },
  { id: 's5', name: '构建 admin-web', type: 'build', status: 'running', repositoryId: 'r4', duration: '1m 20s' },
  { id: 's6', name: '构建 mall-web', type: 'build', status: 'pending', repositoryId: 'r5' },
  { id: 's7', name: '部署后端服务', type: 'deploy', status: 'pending', targetHosts: ['prod-01', 'prod-02'] },
  { id: 's8', name: '部署前端应用', type: 'deploy', status: 'pending', targetHosts: ['web-01'] },
  { id: 's9', name: '更新Nginx配置', type: 'deploy', status: 'pending', targetHosts: ['web-01'] },
  { id: 's10', name: 'Playwright测试', type: 'test', status: 'pending' },
  { id: 's11', name: '生产环境审批', type: 'approval', status: 'pending' },
  { id: 's12', name: '迁移到生产环境', type: 'deploy', status: 'pending', targetHosts: ['prod-01', 'prod-02', 'web-01'] },
];

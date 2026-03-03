import type { EnvVariable } from '@/types';

export const mockEnvVars: EnvVariable[] = [
  // Global variables
  { id: 'g1', key: 'REDIS_HOST', value: 'redis.company.com', isEncrypted: false, scope: 'global', envType: 'all', description: 'Redis服务器地址', updatedAt: '2024-01-08 14:20' },
  { id: 'g2', key: 'LOG_LEVEL', value: 'INFO', isEncrypted: false, scope: 'global', envType: 'all', description: '全局日志级别', updatedAt: '2024-01-05 09:00' },
  { id: 'g3', key: 'DOCKER_REGISTRY', value: 'registry.company.com', isEncrypted: false, scope: 'global', envType: 'all', description: 'Docker镜像仓库地址', updatedAt: '2024-01-01 10:00' },
  { id: 'g4', key: 'NPM_REGISTRY', value: 'https://registry.npmmirror.com', isEncrypted: false, scope: 'global', envType: 'all', description: 'NPM镜像源', updatedAt: '2024-01-01 10:00' },
  { id: 'g5', key: 'DEPLOY_TIMEOUT', value: '300', isEncrypted: false, scope: 'global', envType: 'all', description: '默认部署超时(秒)', updatedAt: '2024-01-02 11:00' },

  // Project variables (project 1)
  { id: 'p1', key: 'DB_PASSWORD', value: '********', isEncrypted: true, scope: 'project', scopeId: '1', envType: 'prod', description: '数据库密码', updatedAt: '2024-01-10 09:30' },
  { id: 'p2', key: 'JWT_SECRET', value: '********', isEncrypted: true, scope: 'project', scopeId: '1', envType: 'all', description: 'JWT签名密钥', updatedAt: '2024-01-05 11:00' },
  { id: 'p3', key: 'API_KEY_QINIU', value: '********', isEncrypted: true, scope: 'project', scopeId: '1', envType: 'prod', description: '七牛云API密钥', updatedAt: '2024-01-03 16:45' },
  { id: 'p4', key: 'LOG_LEVEL', value: 'DEBUG', isEncrypted: false, scope: 'project', scopeId: '1', envType: 'test', description: '项目日志级别（覆盖全局）', updatedAt: '2024-01-02 10:00', inheritedFrom: 'g2' },
  { id: 'p5', key: 'REDIS_HOST', value: 'redis-ecommerce.company.com', isEncrypted: false, scope: 'project', scopeId: '1', envType: 'prod', description: '项目专用Redis地址（覆盖全局）', updatedAt: '2024-01-08 15:00', inheritedFrom: 'g1' },

  // Project variables (project 2)
  { id: 'p6', key: 'DB_PASSWORD', value: '********', isEncrypted: true, scope: 'project', scopeId: '2', envType: 'prod', description: '数据库密码', updatedAt: '2024-01-09 10:00' },
  { id: 'p7', key: 'GRPC_PORT', value: '50051', isEncrypted: false, scope: 'project', scopeId: '2', envType: 'all', description: 'gRPC服务端口', updatedAt: '2024-01-09 10:00' },
];

import type { EnvVariable } from '@/types';

export const mockEnvVars: EnvVariable[] = [
  { id: '1', key: 'DB_PASSWORD', value: '********', isEncrypted: true, scope: 'project', envType: 'prod', description: '数据库密码', updatedAt: '2024-01-10 09:30' },
  { id: '2', key: 'REDIS_HOST', value: 'redis.company.com', isEncrypted: false, scope: 'global', envType: 'all', description: 'Redis服务器地址', updatedAt: '2024-01-08 14:20' },
  { id: '3', key: 'JWT_SECRET', value: '********', isEncrypted: true, scope: 'project', envType: 'all', description: 'JWT签名密钥', updatedAt: '2024-01-05 11:00' },
  { id: '4', key: 'API_KEY_QINIU', value: '********', isEncrypted: true, scope: 'project', envType: 'prod', description: '七牛云API密钥', updatedAt: '2024-01-03 16:45' },
  { id: '5', key: 'LOG_LEVEL', value: 'INFO', isEncrypted: false, scope: 'project', envType: 'test', description: '日志级别', updatedAt: '2024-01-02 10:00' },
];

import type { NginxConfig } from '@/types';

export const mockNginxConfigs: NginxConfig[] = [
  {
    id: '1',
    projectId: '1',
    domain: 'api.company.com',
    type: 'upstream',
    nginxHostId: '4',
    status: 'active',
    config: `# 自动生成的负载均衡配置
upstream order-service {
    server 192.168.1.101:8080 weight=5;
    server 192.168.1.102:8080 weight=5;
    keepalive 32;
}

server {
    listen 80;
    server_name api.company.com;
    access_log /var/log/nginx/api.access.log;

    location /api/orders {
        proxy_pass http://order-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}`,
    upstreamServices: [
      { name: 'order-service', path: '/api/orders', hosts: ['192.168.1.101:8080', '192.168.1.102:8080'] },
    ],
    lastPushedAt: '2024-01-10 14:00',
  },
  {
    id: '2',
    projectId: '1',
    domain: 'admin.company.com',
    type: 'standalone',
    nginxHostId: '4',
    status: 'pending',
    config: `server {
    listen 80;
    server_name admin.company.com;
    root /var/www/admin;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}`,
    repositoryId: 'r4',
    repositoryName: 'admin-web',
    deployPath: '/var/www/admin',
    isFirstDeploy: false,
  },
  {
    id: '3',
    projectId: '1',
    domain: 'mall.company.com',
    type: 'standalone',
    nginxHostId: '4',
    status: 'active',
    config: `server {
    listen 80;
    server_name mall.company.com;
    root /var/www/mall;
    index index.html;
}`,
    repositoryId: 'r5',
    repositoryName: 'mall-web',
    deployPath: '/var/www/mall',
    isFirstDeploy: true,
    lastPushedAt: '2024-01-09 12:00',
  },
];

import type { NginxConfig } from '@/types';

export const mockNginxConfigs: NginxConfig[] = [
  {
    id: '1',
    domain: 'api.company.com',
    type: 'upstream',
    hosts: ['prod-01', 'prod-02'],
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
  },
  {
    id: '2',
    domain: 'admin.company.com',
    type: 'standalone',
    hosts: ['web-01'],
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
  },
  {
    id: '3',
    domain: 'mall.company.com',
    type: 'standalone',
    hosts: ['web-01'],
    status: 'active',
    config: `server {
    listen 80;
    server_name mall.company.com;
    root /var/www/mall;
    index index.html;
}`,
  },
];

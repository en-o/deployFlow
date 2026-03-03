export interface NginxConfig {
  id: string;
  projectId: string;
  domain: string;
  type: 'upstream' | 'standalone';
  nginxHostId: string;
  status: 'active' | 'pending' | 'error';
  config: string;
  repositoryId?: string;
  repositoryName?: string;
  upstreamServices?: { name: string; path: string; hosts: string[] }[];
  sslEnabled?: boolean;
  sslCertPath?: string;
  sslKeyPath?: string;
  deployPath?: string;
  isFirstDeploy?: boolean;
  lastPushedAt?: string;
}

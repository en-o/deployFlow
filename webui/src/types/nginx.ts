export interface NginxConfig {
  id: string;
  domain: string;
  type: 'upstream' | 'standalone';
  hosts: string[];
  status: 'active' | 'pending';
  config: string;
  upstreamServices?: { name: string; path: string; hosts: string[] }[];
}

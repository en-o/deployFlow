export interface EnvVariable {
  id: string;
  key: string;
  value: string;
  isEncrypted: boolean;
  scope: 'global' | 'project' | 'host' | 'app';
  scopeId?: string;
  envType: 'all' | 'test' | 'prod';
  description?: string;
  updatedAt: string;
  inheritedFrom?: string;
  isOverridden?: boolean;
}

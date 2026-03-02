import type { GlobalSettings } from '@/types';

export const mockSettings: GlobalSettings = {
  systemName: 'DeployFlow',
  buildRetentionDays: 30,
  logRetentionDays: 90,
  registryUrl: 'registry.company.com',
  registryNamespace: 'deployflow',
  githubWebhookSecret: '',
  githubPat: '',
  giteeToken: '',
  aiEnabled: true,
  aiProvider: 'openai',
  aiApiKey: '',
  aiModel: 'gpt-4',
  notifyEnabled: true,
  notifyChannel: 'email',
  smtpServer: '',
  senderEmail: '',
  forceHttps: true,
  twoFactorAuth: false,
  sessionTimeout: 30,
  loginFailLock: 5,
};

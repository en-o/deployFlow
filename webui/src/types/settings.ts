export interface GlobalSettings {
  systemName: string;
  buildRetentionDays: number;
  logRetentionDays: number;
  registryUrl: string;
  registryNamespace: string;
  githubWebhookSecret: string;
  githubPat: string;
  giteeToken: string;
  aiEnabled: boolean;
  aiProvider: string;
  aiApiKey: string;
  aiModel: string;
  notifyEnabled: boolean;
  notifyChannel: string;
  smtpServer: string;
  senderEmail: string;
  forceHttps: boolean;
  twoFactorAuth: boolean;
  sessionTimeout: number;
  loginFailLock: number;
}

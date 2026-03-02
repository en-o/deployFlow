import { projectHandlers } from './handlers/projects';
import { hostHandlers } from './handlers/hosts';
import { pipelineHandlers } from './handlers/pipelines';
import { appStoreHandlers } from './handlers/appstore';
import { envVariableHandlers } from './handlers/env-variables';
import { testHandlers } from './handlers/tests';
import { nginxHandlers } from './handlers/nginx';
import { dashboardHandlers } from './handlers/dashboard';
import { settingsHandlers } from './handlers/settings';

export const handlers = [
  ...projectHandlers,
  ...hostHandlers,
  ...pipelineHandlers,
  ...appStoreHandlers,
  ...envVariableHandlers,
  ...testHandlers,
  ...nginxHandlers,
  ...dashboardHandlers,
  ...settingsHandlers,
];

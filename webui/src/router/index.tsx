import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/app-layout';
import { Dashboard } from '@/pages/dashboard';
import { HostsPage } from '@/pages/hosts';
import { AppStorePage } from '@/pages/appstore';
import { SettingsPage } from '@/pages/settings';
import { ProjectLayout } from '@/pages/project-layout';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'hosts', element: <HostsPage /> },
      { path: 'appstore', element: <AppStorePage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'projects/:projectId', element: <ProjectLayout /> },
      { path: 'projects/:projectId/:tab', element: <ProjectLayout /> },
    ],
  },
]);

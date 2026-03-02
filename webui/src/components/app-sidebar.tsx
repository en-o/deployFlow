import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Server,
  Settings,
  ChevronRight,
  Box,
  Store,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { projectApi } from '@/api/projects';
import type { Project } from '@/types';

export function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { open, toggleSidebar } = useSidebar();
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    projectApi.list().then(setProjects);
  }, []);

  const currentPath = location.pathname;

  const navItems = [
    { icon: LayoutDashboard, label: '项目大盘', path: '/' },
    { icon: Server, label: '主机管理', path: '/hosts', badge: '8' },
    { icon: Store, label: '应用商店', path: '/appstore', badge: '12', badgeColor: 'bg-green-100 text-green-600' },
  ];

  return (
    <aside
      className={cn(
        'h-screen shrink-0 border-r border-slate-200 bg-white flex flex-col transition-[width] duration-200 ease-linear overflow-hidden',
        open ? 'w-64' : 'w-14',
      )}
    >
      {/* Header */}
      <div className="p-4 flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 shrink-0 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-200">
          D
        </div>
        {open && (
          <div>
            <div className="font-bold text-slate-800 text-lg whitespace-nowrap">DeployFlow</div>
            <div className="text-xs text-slate-500">v2.0</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2">
        {/* 主导航 */}
        <div className="mb-2">
          {open && <div className="px-2 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">主导航</div>}
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <button
                  onClick={() => navigate(item.path)}
                  className={cn(
                    'flex items-center gap-2 w-full rounded-md p-2 text-sm transition-colors',
                    currentPath === item.path
                      ? 'bg-slate-100 font-medium text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  )}
                  title={!open ? item.label : undefined}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {open && (
                    <>
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className={cn('ml-auto text-xs px-2 py-0.5 rounded-full', item.badgeColor || 'bg-slate-100 text-slate-600')}>
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* 最近项目 */}
        <div className="mb-2">
          {open && <div className="px-2 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">最近项目</div>}
          <ul className="space-y-1">
            {projects.slice(0, 5).map((project) => (
              <li key={project.id}>
                <button
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className={cn(
                    'flex items-center gap-2 w-full rounded-md p-2 text-sm transition-colors group',
                    currentPath.startsWith(`/projects/${project.id}`)
                      ? 'bg-slate-100 font-medium text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  )}
                  title={!open ? project.name : undefined}
                >
                  <Box className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-blue-500" />
                  {open && (
                    <>
                      <span className="truncate">{project.name}</span>
                      <ChevronRight className="w-4 h-4 ml-auto shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* 系统 */}
        <div className="mb-2">
          {open && <div className="px-2 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">系统</div>}
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => navigate('/settings')}
                className={cn(
                  'flex items-center gap-2 w-full rounded-md p-2 text-sm transition-colors',
                  currentPath === '/settings'
                    ? 'bg-slate-100 font-medium text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )}
                title={!open ? '全局设置' : undefined}
              >
                <Settings className="w-5 h-5 shrink-0" />
                {open && <span>全局设置</span>}
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-slate-100 p-3">
        {open ? (
          <>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 shrink-0 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                A
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-700 truncate">Admin</div>
                <div className="text-xs text-slate-500">运维管理员</div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>系统正常</span>
              <span className="ml-auto">Agent: 8/8</span>
            </div>
          </>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
              A
            </div>
          </div>
        )}
      </div>

      {/* Toggle */}
      <button
        onClick={toggleSidebar}
        className="shrink-0 flex items-center justify-center h-10 border-t border-slate-100 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
        title={open ? '收起菜单' : '展开菜单'}
      >
        {open ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
      </button>
    </aside>
  );
}

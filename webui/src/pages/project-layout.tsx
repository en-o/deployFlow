import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  GitBranch,
  Server,
  Key,
  Globe,
  TestTube,
  Settings,
  Layers,
  Package,
  Play,
  MoreVertical,
  Box,
  Database,
} from 'lucide-react';
import { PipelineTab } from '@/pages/tabs/pipeline-tab';
import { RepositoriesTab } from '@/pages/tabs/repositories-tab';
import { HostsTab } from '@/pages/tabs/hosts-tab';
import { EnvVarsTab } from '@/pages/tabs/env-vars-tab';
import { TestsTab } from '@/pages/tabs/tests-tab';
import { NginxTab } from '@/pages/tabs/nginx-tab';
import { SettingsTab } from '@/pages/tabs/settings-tab';
import { EnvironmentsTab } from '@/pages/tabs/environments-tab';
import { projectApi } from '@/api/projects';
import type { Project } from '@/types';

const tabs = [
  { id: 'pipeline', label: '部署编排', icon: GitBranch },
  { id: 'repositories', label: '代码仓库', icon: Box },
  { id: 'hosts', label: '主机管理', icon: Server },
  { id: 'env', label: '环境变量', icon: Key },
  { id: 'environments', label: '依赖环境', icon: Database },
  { id: 'tests', label: '测试中心', icon: TestTube },
  { id: 'nginx', label: 'Nginx配置', icon: Globe },
  { id: 'settings', label: '项目设置', icon: Settings },
];

const statusConfig = {
  running: { color: 'bg-green-500', bg: 'bg-green-50', text: 'text-green-700', label: '运行中' },
  error: { color: 'bg-red-500', bg: 'bg-red-50', text: 'text-red-700', label: '异常' },
  pending: { color: 'bg-yellow-500', bg: 'bg-yellow-50', text: 'text-yellow-700', label: '待审批' },
  building: { color: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-700', label: '构建中' },
};

export function ProjectLayout() {
  const { projectId, tab } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const activeTab = tab || 'pipeline';

  useEffect(() => {
    if (projectId) {
      projectApi.get(projectId).then(setProject);
    }
  }, [projectId]);

  if (!project) {
    return <div className="flex items-center justify-center h-full text-slate-500">加载中...</div>;
  }

  const status = statusConfig[project.status];
  const backendCount = project.repositories.filter(r => r.type === 'backend').length;
  const frontendCount = project.repositories.filter(r => r.type === 'frontend').length;

  const handleTabChange = (newTab: string) => {
    navigate(`/projects/${projectId}/${newTab}`);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'pipeline': return <PipelineTab project={project} />;
      case 'repositories': return <RepositoriesTab project={project} />;
      case 'hosts': return <HostsTab project={project} />;
      case 'env': return <EnvVarsTab project={project} />;
      case 'environments': return <EnvironmentsTab project={project} />;
      case 'tests': return <TestsTab project={project} />;
      case 'nginx': return <NginxTab project={project} />;
      case 'settings': return <SettingsTab project={project} />;
      default: return <PipelineTab project={project} />;
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm ${
                project.techStack[0] === 'Java' ? 'bg-orange-100 text-orange-600' :
                project.techStack[0] === 'Go' ? 'bg-cyan-100 text-cyan-600' :
                'bg-emerald-100 text-emerald-600'
              }`}>
                {project.techStack[0].slice(0, 2)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-slate-800">{project.name}</h1>
                  <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${status.bg}`}>
                    <span className={`w-2 h-2 rounded-full ${status.color} ${project.status === 'running' ? 'animate-pulse' : ''}`} />
                    <span className={`text-xs font-medium ${status.text}`}>{status.label}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-500">{project.description}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-1.5 text-sm"><Layers className="w-4 h-4 text-slate-400" /><span className="text-slate-600">{project.repositories.length} 仓库</span></div>
              <div className="w-px h-4 bg-slate-200" />
              <div className="flex items-center gap-1.5 text-sm"><Package className="w-4 h-4 text-slate-400" /><span className="text-slate-600">{backendCount} 后端</span></div>
              <div className="w-px h-4 bg-slate-200" />
              <div className="flex items-center gap-1.5 text-sm"><span className="text-slate-600">{frontendCount} 前端</span></div>
            </div>
            <div className="px-3 py-1.5 bg-slate-50 rounded-lg">
              <span className="text-sm text-slate-500">当前版本: </span>
              <span className="font-mono text-sm font-medium text-slate-700">{project.version}</span>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700"><Play className="w-4 h-4 mr-2" />立即部署</Button>
            <Button variant="outline" size="icon"><MoreVertical className="w-4 h-4" /></Button>
          </div>
        </div>

        <div className="mt-4">
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="bg-transparent border-b border-slate-200 w-full justify-start rounded-none h-auto p-0 gap-6">
              {tabs.map((t) => {
                const Icon = t.icon;
                return (
                  <TabsTrigger
                    key={t.id}
                    value={t.id}
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-2 flex items-center gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 bg-slate-50">
        {renderTabContent()}
      </div>
    </div>
  );
}

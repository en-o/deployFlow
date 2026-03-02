import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  Plus,
  Folder,
  Play,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Layers,
  Database,
  Server,
} from 'lucide-react';
import { projectApi } from '@/api/projects';
import type { Project } from '@/types';

const techStackColors: Record<string, string> = {
  Java: 'bg-orange-100 text-orange-700 border-orange-200',
  SpringBoot: 'bg-green-100 text-green-700 border-green-200',
  Go: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  gRPC: 'bg-purple-100 text-purple-700 border-purple-200',
  Vue3: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Python: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  MySQL: 'bg-blue-100 text-blue-700 border-blue-200',
  PostgreSQL: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  Redis: 'bg-red-100 text-red-700 border-red-200',
  RabbitMQ: 'bg-orange-100 text-orange-700 border-orange-200',
  Kafka: 'bg-slate-100 text-slate-700 border-slate-200',
  ClickHouse: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Nginx: 'bg-slate-100 text-slate-700 border-slate-200',
};

const statusConfig = {
  running: { color: 'bg-green-500', bg: 'bg-green-50', text: 'text-green-700', label: '运行中' },
  error: { color: 'bg-red-500', bg: 'bg-red-50', text: 'text-red-700', label: '异常' },
  pending: { color: 'bg-yellow-500', bg: 'bg-yellow-50', text: 'text-yellow-700', label: '待审批' },
  building: { color: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-700', label: '构建中' },
};

export function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'running' | 'error' | 'pending'>('all');

  useEffect(() => {
    projectApi.list().then(setProjects);
  }, []);

  const stats = {
    total: projects.length,
    running: projects.filter((p) => p.status === 'running').length,
    pending: projects.filter((p) => p.status === 'pending').length,
    error: projects.filter((p) => p.status === 'error').length,
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || project.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-full p-6">
      {/* 顶部栏 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">项目大盘</h1>
          <p className="text-slate-500 mt-1">管理和监控所有部署项目（每个项目包含多个代码仓库）</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索项目..."
              className="pl-9 w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            新建项目
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card className="border-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">项目总数</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <Folder className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">本周新增 2 个</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">运行中</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stats.running}</p>
              </div>
              <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                <Play className="w-5 h-5 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-green-600 mt-2">健康度 95%</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">待审批</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stats.pending}</p>
              </div>
              <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">2个生产发布</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">异常</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stats.error}</p>
              </div>
              <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
            </div>
            <p className="text-xs text-red-600 mt-2">需要关注</p>
          </CardContent>
        </Card>
      </div>

      {/* 过滤器 */}
      <div className="flex items-center gap-2 mb-4">
        <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')} className={filter === 'all' ? 'bg-blue-600' : ''}>全部</Button>
        <Button variant={filter === 'running' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('running')} className={filter === 'running' ? 'bg-green-600' : ''}>
          <CheckCircle2 className="w-4 h-4 mr-1" />运行中
        </Button>
        <Button variant={filter === 'pending' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('pending')} className={filter === 'pending' ? 'bg-yellow-600' : ''}>
          <Clock className="w-4 h-4 mr-1" />待审批
        </Button>
        <Button variant={filter === 'error' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('error')} className={filter === 'error' ? 'bg-red-600' : ''}>
          <AlertTriangle className="w-4 h-4 mr-1" />异常
        </Button>
        <div className="flex-1" />
        <Button variant="outline" size="sm"><Filter className="w-4 h-4 mr-1" />更多筛选</Button>
      </div>

      {/* 项目列表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredProjects.map((project) => {
          const status = statusConfig[project.status];
          const backendRepos = project.repositories.filter(r => r.type === 'backend');
          const frontendRepos = project.repositories.filter(r => r.type === 'frontend');

          return (
            <Card
              key={project.id}
              className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm ${
                      project.techStack[0] === 'Java' ? 'bg-orange-100 text-orange-600' :
                      project.techStack[0] === 'Go' ? 'bg-cyan-100 text-cyan-600' :
                      'bg-emerald-100 text-emerald-600'
                    }`}>
                      {project.techStack[0].slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{project.name}</h3>
                      <p className="text-sm text-slate-500">{project.description}</p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${status.bg}`}>
                    <span className={`w-2 h-2 rounded-full ${status.color} ${project.status === 'running' ? 'animate-pulse' : ''}`} />
                    <span className={`text-xs font-medium ${status.text}`}>{status.label}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-3 text-sm">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Layers className="w-4 h-4" />
                    <span>{project.repositories.length} 个仓库</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Server className="w-4 h-4" />
                    <span>{backendRepos.length} 后端</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <span>{frontendRepos.length} 前端</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {project.techStack.slice(0, 5).map((tech) => (
                    <Badge key={tech} variant="outline" className={`text-xs ${techStackColors[tech] || 'bg-slate-100 text-slate-700'}`}>{tech}</Badge>
                  ))}
                  {project.techStack.length > 5 && (
                    <Badge variant="outline" className="text-xs bg-slate-100 text-slate-600">+{project.techStack.length - 5}</Badge>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <Database className="w-4 h-4 text-slate-400" />
                  <div className="flex flex-wrap gap-1">
                    {project.requiredEnvironments.map((env) => (
                      <Badge key={env} variant="secondary" className="text-xs">{env}</Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                      {project.hosts.map((host) => (
                        <div key={host} className="w-7 h-7 bg-slate-100 border-2 border-white rounded-full flex items-center justify-center text-xs font-medium text-slate-600" title={host}>
                          {host.slice(0, 2).toUpperCase()}
                        </div>
                      ))}
                    </div>
                    <span className="text-slate-400 text-sm">{project.hosts.length} 台主机</span>
                  </div>
                  <span className="font-mono text-slate-600 text-sm">{project.version}</span>
                </div>

                <div className="mt-3 text-xs text-slate-400">上次部署: {project.lastDeploy}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, GitBranch, FileCode, Globe, Settings, ExternalLink, Copy } from 'lucide-react';
import type { Project, Repository } from '@/types';

interface RepositoriesTabProps {
  project: Project;
}

const typeConfig = {
  backend: { label: '后端服务', icon: FileCode, color: 'bg-blue-100 text-blue-700 border-blue-200' },
  frontend: { label: '前端应用', icon: Globe, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  config: { label: '配置文件', icon: Settings, color: 'bg-slate-100 text-slate-700 border-slate-200' },
  gateway: { label: '网关服务', icon: Globe, color: 'bg-purple-100 text-purple-700 border-purple-200' },
};

export function RepositoriesTab({ project }: RepositoriesTabProps) {
  const backendRepos = project.repositories.filter(r => r.type === 'backend');
  const frontendRepos = project.repositories.filter(r => r.type === 'frontend');
  const configRepos = project.repositories.filter(r => r.type === 'config');

  const renderRepoCard = (repo: Repository) => {
    const config = typeConfig[repo.type];
    const Icon = config.icon;
    return (
      <Card key={repo.id} className="border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.color.split(' ')[0]}`}><Icon className={`w-5 h-5 ${config.color.split(' ')[1]}`} /></div>
              <div><h3 className="font-semibold text-slate-800">{repo.name}</h3><p className="text-xs text-slate-500 font-mono truncate max-w-[300px]">{repo.gitUrl}</p></div>
            </div>
            <Badge variant="outline" className={config.color}>{config.label}</Badge>
          </div>
          <div className="flex items-center gap-4 mb-3 text-sm">
            <div className="flex items-center gap-1.5 text-slate-600"><GitBranch className="w-4 h-4" /><span>{repo.branch}</span></div>
            {repo.dockerfile && <div className="flex items-center gap-1.5 text-slate-600"><span className="text-xs bg-slate-100 px-2 py-0.5 rounded">Dockerfile</span></div>}
            {repo.buildScript && <div className="flex items-center gap-1.5 text-slate-600"><span className="text-xs bg-slate-100 px-2 py-0.5 rounded">{repo.buildScript}</span></div>}
          </div>
          {repo.outputPath && <div className="text-xs text-slate-500 mb-3">输出路径: <code className="bg-slate-100 px-1.5 py-0.5 rounded">{repo.outputPath}</code></div>}
          <div className="flex gap-2 pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" className="flex-1"><ExternalLink className="w-3.5 h-3.5 mr-1" />查看代码</Button>
            <Button variant="outline" size="sm" className="flex-1"><Copy className="w-3.5 h-3.5 mr-1" />复制地址</Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold text-slate-800">代码仓库</h2><p className="text-sm text-slate-500">项目包含 {project.repositories.length} 个代码仓库</p></div>
        <Button className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />添加仓库</Button>
      </div>
      {backendRepos.length > 0 && (<div><h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><FileCode className="w-4 h-4" />后端服务 ({backendRepos.length})</h3><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{backendRepos.map(renderRepoCard)}</div></div>)}
      {frontendRepos.length > 0 && (<div><h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><Globe className="w-4 h-4" />前端应用 ({frontendRepos.length})</h3><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{frontendRepos.map(renderRepoCard)}</div></div>)}
      {configRepos.length > 0 && (<div><h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><Settings className="w-4 h-4" />配置文件 ({configRepos.length})</h3><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{configRepos.map(renderRepoCard)}</div></div>)}
    </div>
  );
}

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus, GitBranch, FileCode, Globe, Settings, Rocket, TestTube, Package, CheckCircle2, XCircle, Loader2, Clock, Store } from 'lucide-react';
import { projectApi } from '@/api/projects';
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

const buildStatusConfig = {
  success: { label: '构建成功', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
  failed: { label: '构建失败', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
  building: { label: '构建中', icon: Loader2, color: 'text-blue-600', bg: 'bg-blue-50' },
  never: { label: '未构建', icon: Clock, color: 'text-slate-400', bg: 'bg-slate-50' },
};

export function RepositoriesTab({ project }: RepositoriesTabProps) {
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [editingRepo, setEditingRepo] = useState<Repository | null>(null);
  const [configTab, setConfigTab] = useState<'build' | 'deploy'>('build');

  const backendRepos = project.repositories.filter(r => r.type === 'backend');
  const frontendRepos = project.repositories.filter(r => r.type === 'frontend');
  const configRepos = project.repositories.filter(r => r.type === 'config');

  const handleBuild = (repo: Repository) => {
    projectApi.buildRepository(project.id, repo.id, { branch: repo.branch });
  };

  const handleDeploy = (repo: Repository) => {
    projectApi.deployRepository(project.id, repo.id);
  };

  const handleTest = (repo: Repository) => {
    projectApi.testRepository(project.id, repo.id);
  };

  const openConfigDialog = (repo: Repository) => {
    setEditingRepo(repo);
    setConfigTab('build');
    setConfigDialogOpen(true);
  };

  const renderRepoCard = (repo: Repository) => {
    const config = typeConfig[repo.type];
    const Icon = config.icon;
    const buildStatus = repo.lastBuildStatus ? buildStatusConfig[repo.lastBuildStatus] : null;
    const BuildStatusIcon = buildStatus?.icon;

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
            {repo.buildConfig?.dockerfile && <div className="flex items-center gap-1.5 text-slate-600"><span className="text-xs bg-slate-100 px-2 py-0.5 rounded">Dockerfile</span></div>}
            {repo.buildConfig?.buildCommand && <div className="flex items-center gap-1.5 text-slate-600"><span className="text-xs bg-slate-100 px-2 py-0.5 rounded truncate max-w-[150px]">{repo.buildConfig.buildCommand}</span></div>}
          </div>

          {/* Build status */}
          {buildStatus && BuildStatusIcon && (
            <div className={`flex items-center gap-2 mb-3 p-2 rounded-lg ${buildStatus.bg}`}>
              <BuildStatusIcon className={`w-4 h-4 ${buildStatus.color} ${repo.lastBuildStatus === 'building' ? 'animate-spin' : ''}`} />
              <span className={`text-sm ${buildStatus.color}`}>{buildStatus.label}</span>
              {repo.lastBuildVersion && <Badge variant="outline" className="text-xs ml-auto">{repo.lastBuildVersion}</Badge>}
              {repo.lastBuildAt && <span className="text-xs text-slate-400">{repo.lastBuildAt}</span>}
            </div>
          )}

          <div className="flex gap-2 pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => handleBuild(repo)} className="gap-1"><Package className="w-3.5 h-3.5" />构建</Button>
            <Button variant="outline" size="sm" onClick={() => handleDeploy(repo)} className="gap-1"><Rocket className="w-3.5 h-3.5" />部署</Button>
            {repo.buildConfig?.testCommand && (
              <Button variant="outline" size="sm" onClick={() => handleTest(repo)} className="gap-1"><TestTube className="w-3.5 h-3.5" />测试</Button>
            )}
            <Button variant="outline" size="sm" onClick={() => openConfigDialog(repo)} className="gap-1 ml-auto"><Settings className="w-3.5 h-3.5" />配置</Button>
            <Button variant="outline" size="sm" className="gap-1"><Store className="w-3.5 h-3.5" />发布</Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold text-slate-800">代码仓库</h2><p className="text-sm text-slate-500">项目包含 {project.repositories.length} 个代码仓库，每个仓库可独立构建/部署/测试</p></div>
        <Button className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />添加仓库</Button>
      </div>
      {backendRepos.length > 0 && (<div><h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><FileCode className="w-4 h-4" />后端服务 ({backendRepos.length})</h3><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{backendRepos.map(renderRepoCard)}</div></div>)}
      {frontendRepos.length > 0 && (<div><h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><Globe className="w-4 h-4" />前端应用 ({frontendRepos.length})</h3><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{frontendRepos.map(renderRepoCard)}</div></div>)}
      {configRepos.length > 0 && (<div><h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><Settings className="w-4 h-4" />配置文件 ({configRepos.length})</h3><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{configRepos.map(renderRepoCard)}</div></div>)}

      {/* Repository Config Dialog */}
      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Settings className="w-5 h-5" />仓库配置 - {editingRepo?.name}</DialogTitle>
          </DialogHeader>
          {editingRepo && (
            <Tabs value={configTab} onValueChange={(v) => setConfigTab(v as 'build' | 'deploy')}>
              <TabsList className="mb-4">
                <TabsTrigger value="build">构建配置</TabsTrigger>
                <TabsTrigger value="deploy">部署配置</TabsTrigger>
              </TabsList>
              <TabsContent value="build" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>构建命令</Label><Input defaultValue={editingRepo.buildConfig?.buildCommand} placeholder="npm run build" /></div>
                  <div className="space-y-2"><Label>Dockerfile</Label><Input defaultValue={editingRepo.buildConfig?.dockerfile} placeholder="Dockerfile" /></div>
                  <div className="space-y-2"><Label>构建参数</Label><Input defaultValue={editingRepo.buildConfig?.buildArgs} placeholder="--build-arg ENV=prod" /></div>
                  <div className="space-y-2"><Label>输出路径</Label><Input defaultValue={editingRepo.buildConfig?.outputPath} placeholder="dist / target/" /></div>
                  <div className="space-y-2"><Label>镜像名称</Label><Input defaultValue={editingRepo.buildConfig?.imageName} placeholder="my-app" /></div>
                  <div className="space-y-2">
                    <Label>镜像标签策略</Label>
                    <Select defaultValue={editingRepo.buildConfig?.imageTag || 'latest'}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="latest">latest</SelectItem>
                        <SelectItem value="git-hash">Git Hash</SelectItem>
                        <SelectItem value="version">版本号</SelectItem>
                        <SelectItem value="custom">自定义</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>预构建命令</Label><Input defaultValue={editingRepo.buildConfig?.preBuildCommand} placeholder="可选" /></div>
                  <div className="space-y-2"><Label>后构建命令</Label><Input defaultValue={editingRepo.buildConfig?.postBuildCommand} placeholder="可选" /></div>
                  <div className="space-y-2"><Label>测试命令</Label><Input defaultValue={editingRepo.buildConfig?.testCommand} placeholder="npm test" /></div>
                  <div className="space-y-2">
                    <Label>测试框架</Label>
                    <Select defaultValue={editingRepo.buildConfig?.testFramework || ''}>
                      <SelectTrigger><SelectValue placeholder="选择测试框架" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jest">Jest</SelectItem>
                        <SelectItem value="playwright">Playwright</SelectItem>
                        <SelectItem value="pytest">Pytest</SelectItem>
                        <SelectItem value="junit">JUnit</SelectItem>
                        <SelectItem value="custom">自定义</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="deploy" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>部署命令</Label><Input defaultValue={editingRepo.deployConfig?.deployCommand} placeholder="可选，默认使用Docker" /></div>
                  <div className="space-y-2"><Label>健康检查URL</Label><Input defaultValue={editingRepo.deployConfig?.healthCheckUrl} placeholder="/health" /></div>
                  <div className="space-y-2"><Label>健康检查超时(秒)</Label><Input type="number" defaultValue={editingRepo.deployConfig?.healthCheckTimeout} placeholder="30" /></div>
                  <div className="space-y-2">
                    <Label>部署策略</Label>
                    <Select defaultValue={editingRepo.deployConfig?.deployStrategy || 'rolling'}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rolling">滚动更新</SelectItem>
                        <SelectItem value="blue_green">蓝绿部署</SelectItem>
                        <SelectItem value="recreate">重建</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>服务端口</Label><Input type="number" defaultValue={editingRepo.deployConfig?.port} placeholder="8080" /></div>
                  <div className="space-y-2"><Label>环境变量文件</Label><Input defaultValue={editingRepo.deployConfig?.envFile} placeholder=".env" /></div>
                </div>
              </TabsContent>
            </Tabs>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setConfigDialogOpen(false)}>保存配置</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

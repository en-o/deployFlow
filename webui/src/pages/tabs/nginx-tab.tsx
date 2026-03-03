import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus, Globe, Layout, Edit, GitCompare, Send, MoreVertical, CheckCircle2, AlertCircle, Copy, Server, RefreshCw, FileCheck, Zap } from 'lucide-react';
import { nginxApi } from '@/api/nginx';
import type { Project, NginxConfig, Host } from '@/types';

interface NginxTabProps {
  project: Project;
}

export function NginxTab({ project }: NginxTabProps) {
  const [configs, setConfigs] = useState<NginxConfig[]>([]);
  const [selectedConfig, setSelectedConfig] = useState<NginxConfig | null>(null);
  const [nginxHosts, setNginxHosts] = useState<Host[]>([]);
  const [selectedNginxHostId, setSelectedNginxHostId] = useState<string>('');

  useEffect(() => {
    nginxApi.list(project.id).then((data) => {
      setConfigs(data);
      if (data.length > 0) setSelectedConfig(data[0]);
    });
    nginxApi.listNginxHosts(project.id).then((hosts) => {
      setNginxHosts(hosts);
      if (hosts.length > 0) setSelectedNginxHostId(hosts[0].id);
    });
  }, [project.id]);

  const frontendRepos = project.repositories.filter((r) => r.type === 'frontend');
  const filteredConfigs = selectedNginxHostId
    ? configs.filter((c) => c.nginxHostId === selectedNginxHostId)
    : configs;

  const handleReload = (id: string) => {
    nginxApi.reload(id);
  };

  const handleValidate = (id: string) => {
    nginxApi.validate(id);
  };

  const handleGenerateConfig = () => {
    // would open a dialog in a full implementation
  };

  if (nginxHosts.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h2 className="text-lg font-semibold text-slate-800">Nginx配置管理</h2><p className="text-sm text-slate-500">需要先分配有Nginx的主机到项目</p></div>
        </div>
        <div className="text-center py-12 text-slate-500">
          <Server className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          <p className="font-medium">暂无安装Nginx的项目主机</p>
          <p className="text-sm mt-1">请先在「主机」标签页分配安装了Nginx的主机</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold text-slate-800">Nginx配置管理</h2><p className="text-sm text-slate-500">先选Nginx主机，再绑定前端仓库配置</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGenerateConfig}><Zap className="w-4 h-4 mr-2" />自动生成配置</Button>
          <Button className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />新增配置</Button>
        </div>
      </div>

      {/* Nginx Host Selection */}
      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-slate-500" />
              <span className="text-sm font-medium text-slate-700">Nginx主机:</span>
            </div>
            <Select value={selectedNginxHostId} onValueChange={setSelectedNginxHostId}>
              <SelectTrigger className="w-64"><SelectValue placeholder="选择Nginx主机" /></SelectTrigger>
              <SelectContent>
                {nginxHosts.map((host) => (
                  <SelectItem key={host.id} value={host.id}>
                    {host.name} ({host.ip}) - Nginx {host.toolConfig.nginx.version}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2 ml-auto">
              <Badge variant="outline" className="text-xs">{filteredConfigs.length} 个配置</Badge>
              <Badge variant="outline" className="text-xs">{frontendRepos.length} 个前端仓库</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-3">
          {filteredConfigs.map((config) => (
            <div key={config.id} className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedConfig?.id === config.id ? 'border-blue-300 bg-blue-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`} onClick={() => setSelectedConfig(config)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${config.type === 'upstream' ? 'bg-blue-100' : 'bg-green-100'}`}>
                    {config.type === 'upstream' ? <Globe className="w-4 h-4 text-blue-600" /> : <Layout className="w-4 h-4 text-green-600" />}
                  </div>
                  <span className="font-medium text-slate-800">{config.domain}</span>
                </div>
                {config.status === 'active' ? <Badge className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" />已生效</Badge> : config.status === 'error' ? <Badge className="bg-red-50 text-red-700 border-red-200"><AlertCircle className="w-3 h-3 mr-1" />错误</Badge> : <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200"><AlertCircle className="w-3 h-3 mr-1" />待推送</Badge>}
              </div>
              <div className="text-sm text-slate-500">
                {config.type === 'upstream' ? '分布式入口' : '独立站点'}
                {config.repositoryName && <span> · <span className="text-blue-600">{config.repositoryName}</span></span>}
              </div>
              {config.isFirstDeploy && <Badge className="mt-2 bg-orange-50 text-orange-700 border-orange-200 text-xs">首次部署</Badge>}
            </div>
          ))}
          <div className="p-4 border border-dashed border-slate-300 rounded-lg hover:border-blue-300 hover:text-blue-600 cursor-pointer transition-all flex flex-col items-center justify-center text-slate-400">
            <Plus className="w-8 h-8 mb-2" /><span className="text-sm font-medium">新增配置</span>
          </div>
        </div>

        <div className="col-span-2">
          {selectedConfig ? (
            <Card className="border-slate-200 h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedConfig.type === 'upstream' ? 'bg-blue-100' : 'bg-green-100'}`}>
                      {selectedConfig.type === 'upstream' ? <Globe className="w-5 h-5 text-blue-600" /> : <Layout className="w-5 h-5 text-green-600" />}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{selectedConfig.domain}</CardTitle>
                      <p className="text-sm text-slate-500">
                        {selectedConfig.type === 'upstream' ? '分布式入口' : '独立站点'}
                        {selectedConfig.repositoryName && <span> · 绑定仓库: <span className="text-blue-600 font-medium">{selectedConfig.repositoryName}</span></span>}
                        {selectedConfig.deployPath && <span> · 路径: <code className="text-xs bg-slate-100 px-1 rounded">{selectedConfig.deployPath}</code></span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedConfig.status === 'active' ? <Badge className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" />已生效</Badge> : selectedConfig.status === 'error' ? <Badge className="bg-red-50 text-red-700 border-red-200"><AlertCircle className="w-3 h-3 mr-1" />错误</Badge> : <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200"><AlertCircle className="w-3 h-3 mr-1" />待推送</Badge>}
                    {selectedConfig.lastPushedAt && <span className="text-xs text-slate-400">最后推送: {selectedConfig.lastPushedAt}</span>}
                    <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-900 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
                    <span className="text-xs text-slate-400">nginx.conf</span>
                    <Button variant="ghost" size="sm" className="h-6 text-slate-400 hover:text-white"><Copy className="w-3 h-3 mr-1" />复制</Button>
                  </div>
                  <div className="p-4 font-mono text-sm text-slate-300 overflow-x-auto"><pre className="whitespace-pre-wrap">{selectedConfig.config}</pre></div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm"><Edit className="w-4 h-4 mr-1" />编辑</Button>
                  <Button variant="outline" size="sm"><GitCompare className="w-4 h-4 mr-1" />预览Diff</Button>
                  <Button variant="outline" size="sm" onClick={() => handleValidate(selectedConfig.id)}><FileCheck className="w-4 h-4 mr-1" />验证配置</Button>
                  <Button variant="outline" size="sm" onClick={() => handleReload(selectedConfig.id)}><RefreshCw className="w-4 h-4 mr-1" />仅重载</Button>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700"><Send className="w-4 h-4 mr-1" />推送更新</Button>
                </div>
                {selectedConfig.status === 'pending' && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />配置已修改，等待推送到Nginx主机
                  </div>
                )}
                {selectedConfig.isFirstDeploy && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />首次部署：需要完整推送配置并重载Nginx
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400">选择一个配置查看详情</div>
          )}
        </div>
      </div>
    </div>
  );
}

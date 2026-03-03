import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Plus,
  Search,
  Terminal,
  FileText,
  Settings,
  Server,
  Monitor,
  Cpu,
  HardDrive,
  Filter,
  Package,
  GitBranch,
  Globe,
  Code,
  Coffee,
  CheckCircle2,
} from 'lucide-react';
import { hostApi } from '@/api/hosts';
import { appStoreApi } from '@/api/appstore';
import type { Host, HostToolConfig, InstalledApp } from '@/types';

type ToolKey = keyof HostToolConfig;

const toolMeta: { key: ToolKey; label: string; icon: React.ElementType }[] = [
  { key: 'docker', label: 'Docker', icon: Package },
  { key: 'maven', label: 'Maven', icon: Coffee },
  { key: 'git', label: 'Git', icon: GitBranch },
  { key: 'node', label: 'Node.js', icon: Globe },
  { key: 'java', label: 'Java', icon: Code },
  { key: 'python', label: 'Python', icon: Code },
  { key: 'nginx', label: 'Nginx', icon: Server },
];

function defaultToolConfig(): HostToolConfig {
  return {
    docker: { installed: false, version: '' },
    maven: { installed: false, version: '' },
    git: { installed: false, version: '' },
    node: { installed: false, version: '' },
    java: { installed: false, version: '' },
    python: { installed: false, version: '' },
    nginx: { installed: false, version: '' },
  };
}

export function HostsPage() {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [installedApps, setInstalledApps] = useState<InstalledApp[]>([]);
  const [toolDialogOpen, setToolDialogOpen] = useState(false);
  const [editingHost, setEditingHost] = useState<Host | null>(null);
  const [editToolConfig, setEditToolConfig] = useState<HostToolConfig>(defaultToolConfig());

  useEffect(() => {
    hostApi.list().then(setHosts);
    appStoreApi.listInstalled().then(setInstalledApps);
  }, []);

  const stats = {
    total: hosts.length,
    online: hosts.filter((h) => h.status === 'online').length,
    offline: hosts.filter((h) => h.status === 'offline').length,
    linux: hosts.filter((h) => h.osType === 'Linux').length,
    windows: hosts.filter((h) => h.osType === 'Windows').length,
  };

  const openToolDialog = (host: Host) => {
    setEditingHost(host);
    setEditToolConfig(JSON.parse(JSON.stringify(host.toolConfig || defaultToolConfig())));
    setToolDialogOpen(true);
  };

  const toggleToolInstalled = (key: ToolKey) => {
    setEditToolConfig((prev) => ({
      ...prev,
      [key]: { ...prev[key], installed: !prev[key].installed },
    }));
  };

  const updateToolVersion = (key: ToolKey, version: string) => {
    setEditToolConfig((prev) => ({
      ...prev,
      [key]: { ...prev[key], version },
    }));
  };

  const handleSaveTools = () => {
    if (!editingHost) return;
    hostApi.updateTools(editingHost.id, editToolConfig).then(() => {
      setHosts(hosts.map((h) =>
        h.id === editingHost.id ? { ...h, toolConfig: editToolConfig } : h
      ));
      setToolDialogOpen(false);
      setEditingHost(null);
    });
  };

  return (
    <div className="min-h-full p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">主机管理</h1>
          <p className="text-slate-500 mt-1">管理部署目标服务器，支持Linux和Windows混合环境</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索主机..." className="pl-9 w-64" />
          </div>
          <Button variant="outline"><Filter className="w-4 h-4 mr-2" />筛选</Button>
          <Button className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />添加主机</Button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-6">
        <Card className="border-slate-200"><CardContent className="p-4"><div className="text-sm text-slate-500">主机总数</div><div className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</div></CardContent></Card>
        <Card className="border-slate-200"><CardContent className="p-4"><div className="text-sm text-slate-500">在线</div><div className="text-2xl font-bold text-green-600 mt-1">{stats.online}</div></CardContent></Card>
        <Card className="border-slate-200"><CardContent className="p-4"><div className="text-sm text-slate-500">离线</div><div className="text-2xl font-bold text-red-600 mt-1">{stats.offline}</div></CardContent></Card>
        <Card className="border-slate-200"><CardContent className="p-4"><div className="text-sm text-slate-500">Linux</div><div className="text-2xl font-bold text-blue-600 mt-1">{stats.linux}</div></CardContent></Card>
        <Card className="border-slate-200"><CardContent className="p-4"><div className="text-sm text-slate-500">Windows</div><div className="text-2xl font-bold text-green-600 mt-1">{stats.windows}</div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {hosts.map((host) => (
          <Card key={host.id} className="border-slate-200 hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${host.osType === 'Linux' ? 'bg-blue-100' : 'bg-green-100'}`}>
                    {host.osType === 'Linux' ? <Server className="w-6 h-6 text-blue-600" /> : <Monitor className="w-6 h-6 text-green-600" />}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 text-lg">{host.name}</div>
                    <div className="text-sm text-slate-500 font-mono">{host.ip}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${host.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-sm text-slate-600">{host.status === 'online' ? '在线' : '离线'}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500 mb-1">操作系统</div><div className="font-medium text-slate-700 text-sm truncate">{host.osVersion}</div></div>
                <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500 mb-1">Docker版本</div><div className={`font-medium text-sm ${host.dockerVersion === '未安装' ? 'text-red-600' : 'text-slate-700'}`}>{host.dockerVersion}</div></div>
                <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500 mb-1">运行容器</div><div className="font-medium text-slate-700 text-sm">{host.containers}个</div></div>
                <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500 mb-1">Agent版本</div><div className="font-medium text-slate-700 text-sm">{host.agentVersion}</div></div>
              </div>

              {(() => {
                const hostApps = installedApps.filter((app) => app.hostIds.includes(host.id));
                return hostApps.length > 0 ? (
                  <div className="mb-4">
                    <div className="text-xs text-slate-500 mb-2">已安装应用 ({hostApps.length})</div>
                    <div className="space-y-2">
                      {hostApps.map((app) => (
                        <div key={app.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${app.status === 'running' ? 'bg-green-500' : app.status === 'stopped' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                          <span className="text-sm font-medium text-slate-700">{app.name}</span>
                          <Badge variant="outline" className="text-xs">{app.version}</Badge>
                          {app.ports.map((p) => (
                            <Badge key={p.host} variant="outline" className="text-xs font-mono bg-slate-50">{p.host}:{p.container}</Badge>
                          ))}
                        </div>
                      ))}
                    </div>
                    <a href="/appstore" className="text-xs text-blue-600 hover:text-blue-800 mt-2 inline-block">+ 安装更多应用</a>
                  </div>
                ) : (
                  <div className="mb-4">
                    <div className="text-xs text-slate-500 mb-2">已安装应用</div>
                    <div className="text-sm text-slate-400 mb-1">暂无已安装应用</div>
                    <a href="/appstore" className="text-xs text-blue-600 hover:text-blue-800">去应用商店安装</a>
                  </div>
                );
              })()}

              {host.status === 'online' && (
                <div className="space-y-3 mb-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-500 flex items-center gap-1"><Cpu className="w-4 h-4" />CPU使用</span>
                      <span className="text-slate-700 font-medium">{host.cpuUsage}%</span>
                    </div>
                    <Progress value={host.cpuUsage} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-500 flex items-center gap-1"><HardDrive className="w-4 h-4" />内存使用</span>
                      <span className="text-slate-700 font-medium">{Math.round(parseInt(host.memoryTotal) * host.memoryUsage / 100)}GB / {host.memoryTotal}</span>
                    </div>
                    <Progress value={host.memoryUsage} className="h-2" />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(host.labels).map(([key, value]) => (
                  <Badge key={key} variant="outline" className="bg-slate-50 text-slate-600">{key}:{value}</Badge>
                ))}
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <Button variant="outline" size="sm" className="flex-1" disabled={host.status === 'offline'}><Terminal className="w-4 h-4 mr-1" />终端</Button>
                <Button variant="outline" size="sm" className="flex-1" disabled={host.status === 'offline'}><FileText className="w-4 h-4 mr-1" />日志</Button>
                <Button variant="outline" size="sm" className="flex-1" onClick={() => openToolDialog(host)}><Settings className="w-4 h-4 mr-1" />配置</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tool Configuration Dialog */}
      <Dialog open={toolDialogOpen} onOpenChange={setToolDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              基础工具配置
            </DialogTitle>
            <DialogDescription>
              {editingHost && `配置主机 ${editingHost.name} (${editingHost.ip}) 的基础工具`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {toolMeta.map(({ key, label, icon: ToolIcon }) => {
              const tool = editToolConfig[key];
              return (
                <div
                  key={key}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    tool.installed ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <Checkbox
                    checked={tool.installed}
                    onCheckedChange={() => toggleToolInstalled(key)}
                  />
                  <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
                    tool.installed ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <ToolIcon className="w-4 h-4" />
                  </div>
                  <Label className={`flex-1 text-sm font-medium cursor-pointer ${
                    tool.installed ? 'text-slate-800' : 'text-slate-400'
                  }`}>
                    {label}
                  </Label>
                  <Input
                    placeholder="版本号"
                    value={tool.version}
                    onChange={(e) => updateToolVersion(key, e.target.value)}
                    disabled={!tool.installed}
                    className={`w-32 text-sm ${!tool.installed ? 'opacity-50' : ''}`}
                  />
                </div>
              );
            })}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToolDialogOpen(false)}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSaveTools}>
              <CheckCircle2 className="w-4 h-4 mr-1" />保存配置
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

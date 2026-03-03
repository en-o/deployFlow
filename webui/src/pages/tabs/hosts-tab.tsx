import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus, Terminal, FileText, Settings, Server, Monitor, Cpu, HardDrive, Trash2 } from 'lucide-react';
import { projectApi } from '@/api/projects';
import { hostApi } from '@/api/hosts';
import type { Project, Host } from '@/types';

interface HostsTabProps {
  project: Project;
}

const roleLabels: Record<string, string> = {
  build: '构建',
  deploy: '部署',
  nginx: 'Nginx',
  general: '通用',
};

const roleColors: Record<string, string> = {
  build: 'bg-blue-50 text-blue-700 border-blue-200',
  deploy: 'bg-green-50 text-green-700 border-green-200',
  nginx: 'bg-purple-50 text-purple-700 border-purple-200',
  general: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function HostsTab({ project }: HostsTabProps) {
  const [hosts, setHosts] = useState<(Host & { role: string })[]>([]);
  const [allHosts, setAllHosts] = useState<Host[]>([]);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedHostIds, setSelectedHostIds] = useState<string[]>([]);
  const [selectedRole, setSelectedRole] = useState<string>('general');

  useEffect(() => {
    projectApi.listProjectHosts(project.id).then(setHosts);
    hostApi.list().then(setAllHosts);
  }, [project.id]);

  const assignedHostIds = hosts.map((h) => h.id);
  const availableHosts = allHosts.filter((h) => !assignedHostIds.includes(h.id) && h.status === 'online');

  const handleAssign = () => {
    Promise.all(
      selectedHostIds.map((hostId) =>
        projectApi.assignHost(project.id, { hostId, role: selectedRole as 'build' | 'deploy' | 'nginx' | 'general' })
      )
    ).then(() => {
      projectApi.listProjectHosts(project.id).then(setHosts);
      setAddDialogOpen(false);
      setSelectedHostIds([]);
      setSelectedRole('general');
    });
  };

  const handleRemove = (hostId: string) => {
    projectApi.removeHost(project.id, hostId).then(() => {
      setHosts(hosts.filter((h) => h.id !== hostId));
    });
  };

  const toggleHostSelection = (hostId: string) => {
    setSelectedHostIds((prev) =>
      prev.includes(hostId) ? prev.filter((id) => id !== hostId) : [...prev, hostId]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold text-slate-800">项目主机</h2><p className="text-sm text-slate-500">从全局主机池中选择分配的部署目标服务器</p></div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setAddDialogOpen(true)}><Plus className="w-4 h-4 mr-2" />从全局主机池添加</Button>
      </div>

      {hosts.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Server className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          <p className="font-medium">暂无分配的主机</p>
          <p className="text-sm mt-1">点击上方按钮从全局主机池中选择主机分配到此项目</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
                    <div className="text-sm text-slate-500 flex items-center gap-1"><span className="font-mono">{host.ip}</span></div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={roleColors[host.role]}>{roleLabels[host.role]}</Badge>
                  <span className={`w-2 h-2 rounded-full ${host.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-sm text-slate-600">{host.status === 'online' ? '在线' : '离线'}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500 mb-1">操作系统</div><div className="font-medium text-slate-700 text-sm">{host.osVersion}</div></div>
                <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500 mb-1">Docker版本</div><div className={`font-medium text-sm ${host.dockerVersion === '未安装' ? 'text-red-600' : 'text-slate-700'}`}>{host.dockerVersion}</div></div>
                <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500 mb-1">运行容器</div><div className="font-medium text-slate-700 text-sm">{host.containers}个</div></div>
                <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500 mb-1">Agent版本</div><div className="font-medium text-slate-700 text-sm">{host.agentVersion}</div></div>
              </div>
              <div className="space-y-3 mb-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1"><span className="text-slate-500 flex items-center gap-1"><Cpu className="w-4 h-4" />CPU使用</span><span className="text-slate-700 font-medium">{host.cpuUsage}%</span></div>
                  <Progress value={host.cpuUsage} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1"><span className="text-slate-500 flex items-center gap-1"><HardDrive className="w-4 h-4" />内存使用</span><span className="text-slate-700 font-medium">{Math.round(parseInt(host.memoryTotal) * host.memoryUsage / 100)}GB / {host.memoryTotal}</span></div>
                  <Progress value={host.memoryUsage} className="h-2" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(host.labels).map(([key, value]) => (
                  <Badge key={key} variant="outline" className="bg-slate-50 text-slate-600">{key}:{value}</Badge>
                ))}
              </div>
              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <Button variant="outline" size="sm" className="flex-1"><Terminal className="w-4 h-4 mr-1" />终端</Button>
                <Button variant="outline" size="sm" className="flex-1"><FileText className="w-4 h-4 mr-1" />日志</Button>
                <Button variant="outline" size="sm" className="flex-1"><Settings className="w-4 h-4 mr-1" />配置</Button>
                <Button variant="outline" size="sm" onClick={() => handleRemove(host.id)}><Trash2 className="w-4 h-4 text-red-400" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add from global host pool dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>从全局主机池添加</DialogTitle>
            <DialogDescription>选择要分配到此项目的主机和角色</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">分配角色</label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="build">构建 - 用于编译和构建镜像</SelectItem>
                  <SelectItem value="deploy">部署 - 用于运行服务</SelectItem>
                  <SelectItem value="nginx">Nginx - 用于反向代理和前端托管</SelectItem>
                  <SelectItem value="general">通用 - 兼顾构建和部署</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">选择主机 ({selectedHostIds.length} 台已选)</label>
              <div className="space-y-2 max-h-60 overflow-auto">
                {availableHosts.length === 0 && <div className="text-sm text-slate-500 py-4 text-center">没有可用的主机</div>}
                {availableHosts.map((host) => (
                  <label key={host.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${selectedHostIds.includes(host.id) ? 'border-blue-300 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <Checkbox checked={selectedHostIds.includes(host.id)} onCheckedChange={() => toggleHostSelection(host.id)} />
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${host.osType === 'Linux' ? 'bg-blue-100' : 'bg-green-100'}`}>
                      {host.osType === 'Linux' ? <Server className="w-4 h-4 text-blue-600" /> : <Monitor className="w-4 h-4 text-green-600" />}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-slate-800 text-sm">{host.name}</div>
                      <div className="text-xs text-slate-500 font-mono">{host.ip}</div>
                    </div>
                    <Badge variant="outline" className="text-xs">{host.osVersion}</Badge>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" disabled={selectedHostIds.length === 0} onClick={handleAssign}>
              添加 {selectedHostIds.length} 台主机
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

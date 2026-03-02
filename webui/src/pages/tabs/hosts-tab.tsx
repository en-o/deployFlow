import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Plus, Terminal, FileText, Settings, Server, Monitor, Cpu, HardDrive } from 'lucide-react';
import { hostApi } from '@/api/hosts';
import type { Project, Host } from '@/types';

interface HostsTabProps {
  project: Project;
}

export function HostsTab({ project: _project }: HostsTabProps) {
  const [hosts, setHosts] = useState<Host[]>([]);

  useEffect(() => {
    hostApi.list().then(setHosts);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold text-slate-800">部署主机</h2><p className="text-sm text-slate-500">管理项目的部署目标服务器</p></div>
        <Button className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />添加主机</Button>
      </div>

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
              </div>
            </CardContent>
          </Card>
        ))}
        <Card className="border-dashed border-slate-300 hover:border-blue-300 hover:bg-blue-50/50 transition-all cursor-pointer">
          <CardContent className="p-5 flex flex-col items-center justify-center h-full min-h-[300px]">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4"><Plus className="w-8 h-8 text-slate-400" /></div>
            <span className="text-slate-500 font-medium">添加新主机</span>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Globe, Layout, Edit, GitCompare, Send, MoreVertical, CheckCircle2, AlertCircle, Copy } from 'lucide-react';
import { nginxApi } from '@/api/nginx';
import type { Project, NginxConfig } from '@/types';

interface NginxTabProps {
  project: Project;
}

export function NginxTab({ project }: NginxTabProps) {
  const [configs, setConfigs] = useState<NginxConfig[]>([]);
  const [selectedConfig, setSelectedConfig] = useState<NginxConfig | null>(null);

  useEffect(() => {
    nginxApi.list(project.id).then((data) => {
      setConfigs(data);
      if (data.length > 0) setSelectedConfig(data[0]);
    });
  }, [project.id]);

  if (!selectedConfig) {
    return <div className="text-slate-500">加载中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold text-slate-800">Nginx配置管理</h2><p className="text-sm text-slate-500">统一管理分布式入口或独立站点配置</p></div>
        <Button className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />新增配置</Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-3">
          {configs.map((config) => (
            <div key={config.id} className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedConfig.id === config.id ? 'border-blue-300 bg-blue-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`} onClick={() => setSelectedConfig(config)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${config.type === 'upstream' ? 'bg-blue-100' : 'bg-green-100'}`}>
                    {config.type === 'upstream' ? <Globe className="w-4 h-4 text-blue-600" /> : <Layout className="w-4 h-4 text-green-600" />}
                  </div>
                  <span className="font-medium text-slate-800">{config.domain}</span>
                </div>
                {config.status === 'active' ? <Badge className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" />已生效</Badge> : <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200"><AlertCircle className="w-3 h-3 mr-1" />待推送</Badge>}
              </div>
              <div className="text-sm text-slate-500">{config.type === 'upstream' ? '分布式入口' : '独立站点'} · {config.hosts.length} 台主机</div>
            </div>
          ))}
          <div className="p-4 border border-dashed border-slate-300 rounded-lg hover:border-blue-300 hover:text-blue-600 cursor-pointer transition-all flex flex-col items-center justify-center text-slate-400">
            <Plus className="w-8 h-8 mb-2" /><span className="text-sm font-medium">新增配置</span>
          </div>
        </div>

        <div className="col-span-2">
          <Card className="border-slate-200 h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedConfig.type === 'upstream' ? 'bg-blue-100' : 'bg-green-100'}`}>
                    {selectedConfig.type === 'upstream' ? <Globe className="w-5 h-5 text-blue-600" /> : <Layout className="w-5 h-5 text-green-600" />}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{selectedConfig.domain}</CardTitle>
                    <p className="text-sm text-slate-500">{selectedConfig.type === 'upstream' ? '分布式入口' : '独立站点'} · 作用主机: {selectedConfig.hosts.join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {selectedConfig.status === 'active' ? <Badge className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" />已生效</Badge> : <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200"><AlertCircle className="w-3 h-3 mr-1" />待推送</Badge>}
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
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700"><Send className="w-4 h-4 mr-1" />推送更新</Button>
              </div>
              {selectedConfig.status === 'pending' && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />配置已修改，等待推送到目标主机 {selectedConfig.hosts.join(', ')}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

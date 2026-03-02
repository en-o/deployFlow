import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Database, CheckCircle2, AlertCircle, ExternalLink, Settings, Play } from 'lucide-react';
import type { Project } from '@/types';

interface EnvironmentsTabProps {
  project: Project;
}

const mockInstalledEnvs = [
  { name: 'MySQL', version: '8.0.35', status: 'installed', host: 'prod-01', port: 3306 },
  { name: 'Redis', version: '7.2.3', status: 'installed', host: 'prod-01', port: 6379 },
  { name: 'RabbitMQ', version: '3.12.8', status: 'installed', host: 'prod-02', port: 5672 },
];

const envIcons: Record<string, string> = {
  MySQL: 'bg-blue-100 text-blue-600',
  PostgreSQL: 'bg-indigo-100 text-indigo-600',
  Redis: 'bg-red-100 text-red-600',
  RabbitMQ: 'bg-orange-100 text-orange-600',
  Kafka: 'bg-slate-100 text-slate-600',
  ClickHouse: 'bg-yellow-100 text-yellow-600',
  Elasticsearch: 'bg-yellow-100 text-yellow-600',
  MongoDB: 'bg-green-100 text-green-600',
};

export function EnvironmentsTab({ project }: EnvironmentsTabProps) {
  const requiredEnvs = project.requiredEnvironments;
  const installedEnvs = mockInstalledEnvs.filter(e => requiredEnvs.includes(e.name));
  const missingEnvs = requiredEnvs.filter(e => !installedEnvs.find(ie => ie.name === e));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold text-slate-800">依赖环境</h2><p className="text-sm text-slate-500">项目运行所需的中间件和数据库</p></div>
        <Button variant="outline"><ExternalLink className="w-4 h-4 mr-2" />去应用商店</Button>
      </div>

      <Card className="border-slate-200">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div><h3 className="font-medium text-slate-800">环境就绪状态</h3><p className="text-sm text-slate-500">{installedEnvs.length}/{requiredEnvs.length} 个环境已安装</p></div>
            <div className="text-right"><span className="text-2xl font-bold text-slate-800">{Math.round((installedEnvs.length / requiredEnvs.length) * 100)}%</span></div>
          </div>
          <Progress value={(installedEnvs.length / requiredEnvs.length) * 100} className="h-2" />
        </CardContent>
      </Card>

      {installedEnvs.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />已安装 ({installedEnvs.length})</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {installedEnvs.map((env) => (
              <Card key={env.name} className="border-slate-200 border-l-4 border-l-green-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${envIcons[env.name] || 'bg-slate-100 text-slate-600'}`}><Database className="w-5 h-5" /></div>
                      <div><h4 className="font-semibold text-slate-800">{env.name}</h4><p className="text-xs text-slate-500">v{env.version}</p></div>
                    </div>
                    <Badge className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" />已就绪</Badge>
                  </div>
                  <div className="space-y-1 text-sm text-slate-600">
                    <div className="flex justify-between"><span>主机</span><span className="font-mono">{env.host}</span></div>
                    <div className="flex justify-between"><span>端口</span><span className="font-mono">{env.port}</span></div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" className="flex-1"><Settings className="w-3.5 h-3.5 mr-1" />配置</Button>
                    <Button variant="outline" size="sm" className="flex-1"><ExternalLink className="w-3.5 h-3.5 mr-1" />连接</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {missingEnvs.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-yellow-600" />需要安装 ({missingEnvs.length})</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {missingEnvs.map((envName) => (
              <Card key={envName} className="border-slate-200 border-l-4 border-l-yellow-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${envIcons[envName] || 'bg-slate-100 text-slate-600'}`}><Database className="w-5 h-5" /></div>
                      <div><h4 className="font-semibold text-slate-800">{envName}</h4><p className="text-xs text-slate-500">未安装</p></div>
                    </div>
                    <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200"><AlertCircle className="w-3 h-3 mr-1" />待安装</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mb-4">该项目需要 {envName} 才能正常运行</p>
                  <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700"><Play className="w-3.5 h-3.5 mr-1" />立即安装</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-0.5"><span className="text-blue-600 text-xs font-bold">i</span></div>
        <div className="text-sm text-blue-800">
          <p className="font-medium mb-1">关于依赖环境</p>
          <ul className="space-y-1 text-blue-700 text-xs">
            <li>· 项目部署前需要确保所有依赖环境已就绪</li>
            <li>· 环境可以从应用商店一键安装</li>
            <li>· 部署编排时会自动检查环境状态</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

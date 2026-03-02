import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Search,
  Download,
  Database,
  Layers,
  MessageSquare,
  Search as SearchIcon,
  Activity,
  CheckCircle2,
  Settings,
  ExternalLink,
  Code,
} from 'lucide-react';
import { appStoreApi } from '@/api/appstore';
import type { AppStoreItem, InstalledApp } from '@/types';

const categoryIcons: Record<string, React.ElementType> = {
  database: Database,
  cache: Layers,
  mq: MessageSquare,
  search: SearchIcon,
  monitor: Activity,
  other: Settings,
};

const categoryLabels: Record<string, string> = {
  database: '数据库',
  cache: '缓存',
  mq: '消息队列',
  search: '搜索引擎',
  monitor: '监控',
  other: '其他',
};

export function AppStorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<AppStoreItem | null>(null);
  const [installDialogOpen, setInstallDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('store');
  const [storeItems, setStoreItems] = useState<AppStoreItem[]>([]);
  const [installedApps, setInstalledApps] = useState<InstalledApp[]>([]);

  useEffect(() => {
    appStoreApi.listItems().then(setStoreItems);
    appStoreApi.listInstalled().then(setInstalledApps);
  }, []);

  const filteredApps = storeItems.filter((app) =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInstall = (app: AppStoreItem) => {
    setSelectedApp(app);
    setInstallDialogOpen(true);
  };

  return (
    <div className="min-h-full p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">应用商店</h1>
          <p className="text-slate-500 mt-1">一键安装常用中间件和数据库</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="搜索应用..." className="pl-9 w-64" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="store">应用商店</TabsTrigger>
          <TabsTrigger value="installed">已安装<Badge variant="secondary" className="ml-2">{installedApps.length}</Badge></TabsTrigger>
        </TabsList>

        <TabsContent value="store" className="mt-0">
          <div className="flex flex-wrap gap-2 mb-6">
            {Object.entries(categoryLabels).map(([key, label]) => {
              const Icon = categoryIcons[key];
              return (
                <Button key={key} variant="outline" size="sm" className="gap-1.5"><Icon className="w-4 h-4" />{label}</Button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredApps.map((app) => {
              const Icon = categoryIcons[app.category];
              return (
                <Card key={app.id} className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all group">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white"><Icon className="w-6 h-6" /></div>
                      <Badge variant="outline" className="text-xs">v{app.version}</Badge>
                    </div>
                    <h3 className="font-semibold text-slate-800 mb-1">{app.name}</h3>
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{app.description}</p>
                    <div className="flex items-center gap-2 mb-4">
                      <Badge variant="secondary" className="text-xs">{categoryLabels[app.category]}</Badge>
                      <span className="text-xs text-slate-400">{app.ports.length} 个端口</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={() => handleInstall(app)}><Download className="w-4 h-4 mr-1" />安装</Button>
                      <Button variant="outline" size="sm"><ExternalLink className="w-4 h-4" /></Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="installed" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {installedApps.map((app) => {
              const appInfo = storeItems.find(a => a.id === app.appId);
              const Icon = appInfo ? categoryIcons[appInfo.category] : Settings;
              return (
                <Card key={app.id} className="border-slate-200">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center text-white"><Icon className="w-5 h-5" /></div>
                        <div><h3 className="font-semibold text-slate-800">{app.name}</h3><p className="text-xs text-slate-500">v{app.version}</p></div>
                      </div>
                      <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${app.status === 'running' ? 'bg-green-50' : 'bg-red-50'}`}>
                        <span className={`w-2 h-2 rounded-full ${app.status === 'running' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                        <span className={`text-xs font-medium ${app.status === 'running' ? 'text-green-700' : 'text-red-700'}`}>{app.status === 'running' ? '运行中' : '已停止'}</span>
                      </div>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm"><span className="text-slate-500">主机</span><span className="text-slate-700">{app.hostId}</span></div>
                      <div className="flex items-center justify-between text-sm"><span className="text-slate-500">端口映射</span><span className="font-mono text-slate-700">{app.ports.map(p => `${p.host}:${p.container}`).join(', ')}</span></div>
                      <div className="flex items-center justify-between text-sm"><span className="text-slate-500">安装时间</span><span className="text-slate-700">{app.createdAt}</span></div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1"><Settings className="w-4 h-4 mr-1" />配置</Button>
                      <Button variant="outline" size="sm" className="flex-1"><Code className="w-4 h-4 mr-1" />日志</Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={installDialogOpen} onOpenChange={setInstallDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedApp && (<><Download className="w-5 h-5" />安装 {selectedApp.name}</>)}
            </DialogTitle>
            <DialogDescription>{selectedApp?.description}</DialogDescription>
          </DialogHeader>
          {selectedApp && (
            <div className="space-y-6">
              <div>
                <Label className="text-sm font-medium mb-2 block">Docker Compose 配置</Label>
                <div className="bg-slate-900 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 bg-slate-800 border-b border-slate-700">
                    <span className="text-xs text-slate-400">docker-compose.yml</span>
                    <Button variant="ghost" size="sm" className="h-6 text-slate-400 hover:text-white"><Code className="w-3 h-3 mr-1" />复制</Button>
                  </div>
                  <pre className="p-3 text-xs text-slate-300 overflow-auto max-h-48">{selectedApp.composeYaml}</pre>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium mb-2 block">环境变量配置</Label>
                <div className="space-y-3">
                  {selectedApp.defaultEnv.map((env) => (
                    <div key={env.id} className="grid grid-cols-3 gap-3">
                      <Input value={env.key} disabled className="bg-slate-50" />
                      <Input type={env.isEncrypted ? 'password' : 'text'} defaultValue={env.value} className="col-span-2" />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium mb-2 block">端口映射</Label>
                <div className="space-y-2">
                  {selectedApp.ports.map((port, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-50 rounded-lg px-3 py-2 text-sm"><span className="text-slate-500">容器端口: </span><span className="font-mono">{port.container}</span></div>
                      <span className="text-slate-400">&rarr;</span>
                      <div className="flex-1"><Input type="number" defaultValue={port.host} className="text-sm" /></div>
                      <span className="text-xs text-slate-500 w-32">{port.description}</span>
                    </div>
                  ))}
                </div>
              </div>
              {selectedApp.volumes.length > 0 && (
                <div>
                  <Label className="text-sm font-medium mb-2 block">数据卷</Label>
                  <div className="space-y-2">
                    {selectedApp.volumes.map((vol, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-sm">
                        <div className="flex-1 bg-slate-50 rounded-lg px-3 py-2"><span className="text-slate-500">容器: </span><span className="font-mono">{vol.container}</span></div>
                        <span className="text-slate-400">&rarr;</span>
                        <div className="flex-1 bg-slate-50 rounded-lg px-3 py-2"><span className="text-slate-500">主机: </span><span className="font-mono">{vol.host}</span></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800"><span className="font-medium">安装说明: </span>{selectedApp.installGuide}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setInstallDialogOpen(false)}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700"><CheckCircle2 className="w-4 h-4 mr-2" />确认安装</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from '@/components/ui/tabs';
import {
  Search, Download, Database, Layers, MessageSquare, Search as SearchIcon,
  Activity, CheckCircle2, Settings, ExternalLink, Code, Server,
  ChevronRight, ChevronLeft, Monitor, Package, Rocket, GitBranch,
  Cpu, FileCode, Box,
} from 'lucide-react';
import { appStoreApi } from '@/api/appstore';
import { hostApi } from '@/api/hosts';
import type { AppStoreItem, InstalledApp, Host, ProjectTemplate } from '@/types';

const categoryIcons: Record<string, React.ElementType> = {
  database: Database,
  cache: Layers,
  mq: MessageSquare,
  search: SearchIcon,
  monitor: Activity,
  runtime: Cpu,
  tool: Settings,
  business_service: Package,
  project_template: FileCode,
  other: Settings,
};

const categoryLabels: Record<string, string> = {
  database: '数据库',
  cache: '缓存',
  mq: '消息队列',
  search: '搜索引擎',
  monitor: '监控',
  runtime: '运行时',
  tool: '工具',
  business_service: '业务服务',
  project_template: '项目模板',
  other: '其他',
};

export function AppStorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<AppStoreItem | null>(null);
  const [installDialogOpen, setInstallDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('infrastructure');
  const [storeItems, setStoreItems] = useState<AppStoreItem[]>([]);
  const [installedApps, setInstalledApps] = useState<InstalledApp[]>([]);
  const [hosts, setHosts] = useState<Host[]>([]);
  const [templates, setTemplates] = useState<ProjectTemplate[]>([]);

  const [installStep, setInstallStep] = useState<1 | 2>(1);
  const [selectedHostIds, setSelectedHostIds] = useState<string[]>([]);

  useEffect(() => {
    appStoreApi.listItems().then(setStoreItems);
    appStoreApi.listInstalled().then(setInstalledApps);
    hostApi.list().then(setHosts);
    appStoreApi.listTemplates().then(setTemplates);
  }, []);

  const infrastructureApps = storeItems.filter((app) => app.storeType === 'infrastructure');
  const businessApps = storeItems.filter((app) => app.storeType === 'business');

  const filterApps = (apps: AppStoreItem[]) =>
    apps.filter((app) =>
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const filteredInfraApps = filterApps(infrastructureApps);
  const filteredBusinessApps = filterApps(businessApps);
  const filteredTemplates = templates.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onlineHosts = hosts.filter((h) => h.status === 'online');

  const handleInstall = (app: AppStoreItem) => {
    setSelectedApp(app);
    setInstallStep(1);
    setSelectedHostIds([]);
    setInstallDialogOpen(true);
  };

  const toggleHostSelection = (hostId: string) => {
    setSelectedHostIds((prev) =>
      prev.includes(hostId) ? prev.filter((id) => id !== hostId) : [...prev, hostId]
    );
  };

  const handleConfirmInstall = () => {
    if (!selectedApp) return;
    const envMap: Record<string, string> = {};
    selectedApp.defaultEnv.forEach((e) => {
      envMap[e.key] = e.value;
    });
    appStoreApi.install({
      appId: selectedApp.id,
      hostIds: selectedHostIds,
      env: envMap,
      ports: selectedApp.ports.map((p) => ({ container: p.container, host: p.host })),
    }).then((newApp) => {
      setInstalledApps([...installedApps, newApp]);
      setInstallDialogOpen(false);
    });
  };

  const getHostName = (hostId: string) => {
    const host = hosts.find((h) => h.id === hostId);
    return host ? host.name : hostId;
  };

  const infraCategories = ['database', 'cache', 'mq', 'search', 'monitor', 'runtime', 'tool'];
  const businessCategories = ['business_service'];

  const renderAppCard = (app: AppStoreItem) => {
    const Icon = categoryIcons[app.category] || Settings;
    const gradientClass = app.storeType === 'business'
      ? 'from-green-500 to-green-600'
      : 'from-blue-500 to-blue-600';

    return (
      <Card key={app.id} className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all group">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className={`w-12 h-12 bg-gradient-to-br ${gradientClass} rounded-xl flex items-center justify-center text-white`}>
              <Icon className="w-6 h-6" />
            </div>
            <Badge variant="outline" className="text-xs">v{app.version}</Badge>
          </div>
          <h3 className="font-semibold text-slate-800 mb-1">{app.name}</h3>
          <p className="text-sm text-slate-500 mb-3 line-clamp-2">{app.description}</p>
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="secondary" className="text-xs">{categoryLabels[app.category] || app.category}</Badge>
            {app.dockerImage && <span className="text-xs text-slate-400 font-mono truncate max-w-[120px]">{app.dockerImage}</span>}
            {!app.dockerImage && <span className="text-xs text-slate-400">{app.ports.length} 个端口</span>}
          </div>
          {app.storeType === 'business' && app.publishedBy && (
            <div className="text-xs text-slate-400 mb-3">
              发布者: {app.publishedBy} {app.publishedAt && <span>· {app.publishedAt}</span>}
            </div>
          )}
          {app.tags && app.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {app.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs bg-slate-50">{tag}</Badge>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={() => handleInstall(app)}>
              <Download className="w-4 h-4 mr-1" />安装
            </Button>
            <Button variant="outline" size="sm"><ExternalLink className="w-4 h-4" /></Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderCategoryFilter = (categories: string[]) => (
    <div className="flex flex-wrap gap-2 mb-6">
      {categories.map((key) => {
        const Icon = categoryIcons[key];
        const label = categoryLabels[key];
        if (!Icon || !label) return null;
        return (
          <Button key={key} variant="outline" size="sm" className="gap-1.5">
            <Icon className="w-4 h-4" />{label}
          </Button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-full p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">应用商店</h1>
          <p className="text-slate-500 mt-1">环境应用、业务应用和项目模板</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="搜索应用..." className="pl-9 w-64" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="infrastructure" className="gap-1.5"><Database className="w-4 h-4" />环境应用</TabsTrigger>
          <TabsTrigger value="business" className="gap-1.5"><Package className="w-4 h-4" />业务应用</TabsTrigger>
          <TabsTrigger value="templates" className="gap-1.5"><FileCode className="w-4 h-4" />项目模板</TabsTrigger>
          <TabsTrigger value="installed" className="gap-1.5">
            已安装<Badge variant="secondary" className="ml-2">{installedApps.length}</Badge>
          </TabsTrigger>
        </TabsList>

        {/* Infrastructure Apps */}
        <TabsContent value="infrastructure" className="mt-0">
          {renderCategoryFilter(infraCategories)}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredInfraApps.map(renderAppCard)}
          </div>
          {filteredInfraApps.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <Database className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="font-medium">未找到匹配的环境应用</p>
            </div>
          )}
        </TabsContent>

        {/* Business Apps */}
        <TabsContent value="business" className="mt-0">
          {renderCategoryFilter(businessCategories)}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredBusinessApps.map(renderAppCard)}
          </div>
          {filteredBusinessApps.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <Package className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="font-medium">暂无业务应用</p>
              <p className="text-sm mt-1">可从项目仓库发布Docker化服务到此处</p>
            </div>
          )}
        </TabsContent>

        {/* Project Templates */}
        <TabsContent value="templates" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates.map((tpl) => (
              <Card key={tpl.id} className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center text-white">
                      <Box className="w-6 h-6" />
                    </div>
                    <Badge variant="outline" className="text-xs">{tpl.downloads} 次使用</Badge>
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-1">{tpl.name}</h3>
                  <p className="text-sm text-slate-500 mb-3 line-clamp-2">{tpl.description}</p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {tpl.techStack.map((tech) => (
                      <Badge key={tech} variant="secondary" className="text-xs">{tech}</Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400 mb-4">
                    <span className="flex items-center gap-1"><GitBranch className="w-3 h-3" />{tpl.repositories.length} 个仓库</span>
                    <span>发布者: {tpl.publishedBy}</span>
                    <span>{tpl.publishedAt}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1 bg-purple-600 hover:bg-purple-700">
                      <Rocket className="w-4 h-4 mr-1" />使用模板
                    </Button>
                    <Button variant="outline" size="sm"><ExternalLink className="w-4 h-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {filteredTemplates.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <FileCode className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="font-medium">暂无项目模板</p>
              <p className="text-sm mt-1">可将项目发布为Docker Compose模板供复用</p>
            </div>
          )}
        </TabsContent>

        {/* Installed */}
        <TabsContent value="installed" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {installedApps.map((app) => {
              const appInfo = storeItems.find((a) => a.id === app.appId);
              const Icon = appInfo ? categoryIcons[appInfo.category] || Settings : Settings;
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
                      <div className="flex items-start justify-between text-sm">
                        <span className="text-slate-500 shrink-0">主机</span>
                        <div className="flex flex-wrap gap-1 justify-end">
                          {app.hostIds && app.hostIds.length > 0 ? (
                            app.hostIds.map((hid) => (
                              <Badge key={hid} variant="outline" className="text-xs bg-slate-50">
                                <Server className="w-3 h-3 mr-1" />{getHostName(hid)}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-slate-700">{app.hostId}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm"><span className="text-slate-500">端口映射</span><span className="font-mono text-slate-700">{app.ports.map((p) => `${p.host}:${p.container}`).join(', ')}</span></div>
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
          {installedApps.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="font-medium">暂无已安装应用</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Two-step Install Dialog */}
      <Dialog open={installDialogOpen} onOpenChange={setInstallDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedApp && (<><Download className="w-5 h-5" />安装 {selectedApp.name}</>)}
            </DialogTitle>
            <DialogDescription>
              {installStep === 1 ? '第 1 步: 选择目标主机' : '第 2 步: 配置安装详情'}
            </DialogDescription>
          </DialogHeader>

          {selectedApp && installStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">选择目标主机</Label>
                <span className="text-xs text-slate-500">已选择 {selectedHostIds.length} 台</span>
              </div>
              <div className="space-y-2 max-h-72 overflow-auto">
                {onlineHosts.map((host) => (
                  <label
                    key={host.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedHostIds.includes(host.id)
                        ? 'border-blue-300 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Checkbox
                      checked={selectedHostIds.includes(host.id)}
                      onCheckedChange={() => toggleHostSelection(host.id)}
                    />
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      host.osType === 'Linux' ? 'bg-blue-100' : 'bg-green-100'
                    }`}>
                      {host.osType === 'Linux' ? <Server className="w-5 h-5 text-blue-600" /> : <Monitor className="w-5 h-5 text-green-600" />}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-slate-800">{host.name}</div>
                      <div className="text-xs text-slate-500 font-mono">{host.ip}</div>
                    </div>
                    <Badge variant="outline" className="text-xs">{host.osVersion}</Badge>
                  </label>
                ))}
              </div>
            </div>
          )}

          {selectedApp && installStep === 2 && (
            <div className="space-y-6">
              <div>
                <Label className="text-sm font-medium mb-2 block">目标主机</Label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedHostIds.map((hid) => (
                    <Badge key={hid} className="bg-blue-100 text-blue-700">
                      <Server className="w-3 h-3 mr-1" />{getHostName(hid)}
                    </Badge>
                  ))}
                </div>
              </div>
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
            {installStep === 1 ? (
              <>
                <Button variant="outline" onClick={() => setInstallDialogOpen(false)}>取消</Button>
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={selectedHostIds.length === 0}
                  onClick={() => setInstallStep(2)}
                >
                  下一步: 配置 ({selectedHostIds.length} 台主机)
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setInstallStep(1)}>
                  <ChevronLeft className="w-4 h-4 mr-1" />上一步
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleConfirmInstall}>
                  <CheckCircle2 className="w-4 h-4 mr-1" />确认安装到 {selectedHostIds.length} 台主机
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

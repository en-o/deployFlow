import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Play,
  Video,
  CheckCircle2,
  XCircle,
  Clock,
  FileCode,
  Download,
  RefreshCw,
  Settings,
  Link2,
  LinkIcon,
  Unlink,
  BarChart3,
  TestTube,
} from 'lucide-react';
import { testApi } from '@/api/tests';
import type { Project, TestCase, TestSuite, TestRecording, ApifoxConfig } from '@/types';

interface TestsTabProps {
  project: Project;
}

export function TestsTab({ project }: TestsTabProps) {
  // Data state
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [testSuites, setTestSuites] = useState<TestSuite[]>([]);
  const [recordings, setRecordings] = useState<TestRecording[]>([]);
  const [apifoxConfig, setApifoxConfig] = useState<ApifoxConfig | null>(null);

  // UI state
  const [isRecording, setIsRecording] = useState(false);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<Partial<ApifoxConfig>>({});
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    testApi.listCases(project.id).then(setTestCases);
    testApi.listSuites(project.id).then(setTestSuites);
    testApi.listRecordings(project.id).then(setRecordings);
    testApi.getApifoxConfig(project.id).then(setApifoxConfig);
  }, [project.id]);

  const isApifoxConfigured = apifoxConfig && apifoxConfig.apiToken;

  const handleSaveConfig = () => {
    testApi.updateApifoxConfig(project.id, editingConfig).then((saved) => {
      setApifoxConfig(saved);
      setConfigDialogOpen(false);
    });
  };

  const handleSync = () => {
    setSyncing(true);
    testApi.syncFromApifox(project.id).then(({ cases, suites }) => {
      setTestCases((prev) => {
        const manualCases = prev.filter((c) => c.source === 'manual');
        return [...cases, ...manualCases];
      });
      setTestSuites((prev) => {
        const manualSuites = prev.filter((s) => s.source === 'manual');
        return [...suites, ...manualSuites];
      });
      setSyncing(false);
    });
  };

  const handleRunSuite = (suiteId: string) => {
    testApi.runSuite(project.id, suiteId).then((updated) => {
      setTestSuites(testSuites.map((s) => (s.id === updated.id ? updated : s)));
    });
  };

  const openConfigDialog = () => {
    setEditingConfig(apifoxConfig ? { ...apifoxConfig } : { projectId: '', apiToken: '', syncEnabled: false, syncInterval: 30 });
    setConfigDialogOpen(true);
  };

  // Stats
  const apifoxCases = testCases.filter((c) => c.source === 'apifox');
  const totalCases = testCases.length;
  const passRate = totalCases > 0
    ? Math.round((testCases.filter((c) => c.status === 'pass').length / totalCases) * 1000) / 10
    : 0;

  const statusBadge = (status: string) => {
    switch (status) {
      case 'pass': return <Badge className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" />通过</Badge>;
      case 'fail': return <Badge className="bg-red-50 text-red-700 border-red-200"><XCircle className="w-3 h-3 mr-1" />失败</Badge>;
      case 'running': return <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200"><Clock className="w-3 h-3 mr-1" />运行中</Badge>;
      default: return <Badge className="bg-slate-100 text-slate-600"><Clock className="w-3 h-3 mr-1" />待运行</Badge>;
    }
  };

  const sourceBadge = (source: string) => {
    if (source === 'apifox') return <Badge variant="outline" className="text-xs bg-indigo-50 text-indigo-700 border-indigo-200">Apifox</Badge>;
    return <Badge variant="outline" className="text-xs bg-slate-50 text-slate-600 border-slate-200">手动</Badge>;
  };

  const methodBadge = (method: string) => {
    switch (method) {
      case 'GET': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">{method}</Badge>;
      case 'POST': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{method}</Badge>;
      case 'PUT': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">{method}</Badge>;
      case 'DELETE': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">{method}</Badge>;
      default: return <Badge variant="outline">{method}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">测试用例总数</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{totalCases}</p>
              </div>
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <FileCode className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">Apifox同步 {apifoxCases.length} 个</p>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Playwright录制</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{recordings.length}</p>
              </div>
              <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                <Video className="w-5 h-5 text-purple-600" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">{isRecording ? '1个正在录制中' : '暂无录制进行中'}</p>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">最近通过率</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{passRate}%</p>
              </div>
              <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-green-600 mt-2">基于全部用例统计</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="apifox" className="w-full">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="apifox" className="flex items-center gap-1.5">
            <TestTube className="w-3.5 h-3.5" />API测试(Apifox)
          </TabsTrigger>
          <TabsTrigger value="playwright" className="flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5" />Playwright E2E
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5" />测试报告
          </TabsTrigger>
        </TabsList>

        {/* ===== Tab 1: API Testing (Apifox) ===== */}
        <TabsContent value="apifox" className="mt-4 space-y-4">
          {/* Connection Status Bar */}
          <Card className="border-slate-200">
            <CardContent className="p-4">
              {isApifoxConfigured ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <Link2 className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-800">Apifox 已连接</span>
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                        <span>项目ID: {apifoxConfig!.projectId}</span>
                        <span>|</span>
                        <span>上次同步: {apifoxConfig!.lastSyncAt || '从未'}</span>
                        {apifoxConfig!.syncEnabled && (
                          <><span>|</span><span>自动同步: 每{apifoxConfig!.syncInterval}分钟</span></>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleSync} disabled={syncing}>
                      <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
                      {syncing ? '同步中...' : '立即同步'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={openConfigDialog}>
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <Unlink className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <span className="text-sm font-medium text-slate-600">Apifox 未配置</span>
                      <p className="text-xs text-slate-400 mt-0.5">配置Apifox项目连接后，可自动同步API测试用例和套件</p>
                    </div>
                  </div>
                  <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700" onClick={openConfigDialog}>
                    <LinkIcon className="w-4 h-4 mr-2" />配置连接
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Test Cases */}
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">接口测试用例</CardTitle>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />新建用例
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {testCases.map((testCase) => (
                  <div
                    key={testCase.id}
                    className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer group"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-medium text-slate-800">{testCase.name}</span>
                        {methodBadge(testCase.method)}
                        <span className="font-mono text-sm text-slate-500">{testCase.url}</span>
                        {sourceBadge(testCase.source)}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        {testCase.duration && (
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{testCase.duration}</span>
                        )}
                        <span>上次运行: {testCase.lastRun || '从未'}</span>
                        {testCase.apifoxId && (
                          <span className="text-indigo-400">Apifox: {testCase.apifoxId}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {statusBadge(testCase.status)}
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-3.5 h-3.5 mr-1" />运行
                      </Button>
                    </div>
                  </div>
                ))}
                {testCases.length === 0 && (
                  <div className="text-center text-slate-400 py-8">
                    暂无测试用例{isApifoxConfigured ? '，点击"立即同步"从Apifox导入' : '，请先配置Apifox连接'}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Test Suites */}
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">测试套件</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {testSuites.map((suite) => (
                  <div
                    key={suite.id}
                    className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-800">{suite.name}</span>
                      {statusBadge(suite.status)}
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-sm text-slate-500">包含 {suite.count} 个测试用例</span>
                      {sourceBadge(suite.source)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">上次运行: {suite.lastRun}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2"
                        onClick={() => handleRunSuite(suite.id)}
                        disabled={suite.status === 'running'}
                      >
                        <Play className="w-3 h-3 mr-1" />运行
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== Tab 2: Playwright E2E ===== */}
        <TabsContent value="playwright" className="mt-4">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Playwright 录制中心</CardTitle>
              <Button
                size="sm"
                className={isRecording ? 'bg-slate-700' : 'bg-red-600 hover:bg-red-700'}
                onClick={() => setIsRecording(!isRecording)}
              >
                <Video className={`w-4 h-4 mr-2 ${isRecording ? '' : 'fill-current'}`} />
                {isRecording ? '停止录制' : '开始录制'}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="bg-slate-900 rounded-lg p-4 mb-4 font-mono text-sm text-slate-300 h-48 overflow-auto">
                {isRecording ? (
                  <>{`// 正在录制...\nconst { chromium } = require('playwright');\nconst browser = await chromium.launch();\nconst page = await browser.newPage();\n\nawait page.goto('https://admin.company.com');\nawait page.click('[data-testid="username-input"]');\nawait page.fill('[data-testid="username-input"]', 'admin');`}</>
                ) : (
                  <>{`// 等待开始录制...\n// 点击"开始录制"按钮启动浏览器\n// 系统将自动记录你的操作并生成代码`}</>
                )}
              </div>
              <div className="space-y-2">
                {recordings.map((recording) => (
                  <div
                    key={recording.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center">
                        <Video className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-800">{recording.name}</div>
                        <div className="text-xs text-slate-500">
                          录制于 {recording.date} | {recording.steps} 步操作
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Play className="w-4 h-4 text-slate-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Download className="w-4 h-4 text-slate-600" />
                      </Button>
                    </div>
                  </div>
                ))}
                {recordings.length === 0 && (
                  <div className="text-center text-slate-400 py-8">
                    暂无录制记录，点击"开始录制"创建第一个E2E测试
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== Tab 3: Test Reports ===== */}
        <TabsContent value="reports" className="mt-4 space-y-4">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">测试概览</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg text-center">
                  <p className="text-2xl font-bold text-slate-800">{totalCases}</p>
                  <p className="text-sm text-slate-500 mt-1">用例总数</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <p className="text-2xl font-bold text-green-700">{testCases.filter((c) => c.status === 'pass').length}</p>
                  <p className="text-sm text-green-600 mt-1">通过</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg text-center">
                  <p className="text-2xl font-bold text-red-700">{testCases.filter((c) => c.status === 'fail').length}</p>
                  <p className="text-sm text-red-600 mt-1">失败</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg text-center">
                  <p className="text-2xl font-bold text-purple-700">{recordings.length}</p>
                  <p className="text-sm text-purple-600 mt-1">E2E录制</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">最近测试运行</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {testSuites.filter((s) => s.lastRun !== '未运行').map((suite) => (
                  <div
                    key={suite.id}
                    className="flex items-center justify-between p-3 border border-slate-200 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {statusBadge(suite.status)}
                      <div>
                        <span className="text-sm font-medium text-slate-800">{suite.name}</span>
                        <span className="text-xs text-slate-400 ml-2">({suite.count} 个用例)</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {sourceBadge(suite.source)}
                      <span className="text-xs text-slate-400">{suite.lastRun}</span>
                    </div>
                  </div>
                ))}
                {testSuites.filter((s) => s.lastRun !== '未运行').length === 0 && (
                  <div className="text-center text-slate-400 py-8">暂无测试运行记录</div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">数据来源分布</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border border-indigo-200 bg-indigo-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Link2 className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-medium text-indigo-800">Apifox 同步</span>
                  </div>
                  <p className="text-2xl font-bold text-indigo-700">{apifoxCases.length} <span className="text-sm font-normal">用例</span></p>
                  <p className="text-xs text-indigo-500 mt-1">{testSuites.filter((s) => s.source === 'apifox').length} 个套件</p>
                </div>
                <div className="p-4 border border-slate-200 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <FileCode className="w-4 h-4 text-slate-600" />
                    <span className="text-sm font-medium text-slate-800">手动创建</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-700">{testCases.filter((c) => c.source === 'manual').length} <span className="text-sm font-normal">用例</span></p>
                  <p className="text-xs text-slate-500 mt-1">{testSuites.filter((s) => s.source === 'manual').length} 个套件</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ===== Apifox Config Dialog ===== */}
      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Apifox 连接配置</DialogTitle>
            <DialogDescription>配置Apifox项目连接，启用API测试用例自动同步</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Apifox 项目ID</Label>
              <Input
                placeholder="例如: apifox-12345"
                value={editingConfig.projectId || ''}
                onChange={(e) => setEditingConfig({ ...editingConfig, projectId: e.target.value })}
              />
              <p className="text-xs text-slate-500">在Apifox项目设置中获取项目ID</p>
            </div>
            <div className="space-y-2">
              <Label>API Token</Label>
              <Input
                type="password"
                placeholder="输入Apifox API访问令牌"
                value={editingConfig.apiToken || ''}
                onChange={(e) => setEditingConfig({ ...editingConfig, apiToken: e.target.value })}
              />
              <p className="text-xs text-slate-500">在Apifox个人设置 &gt; API访问令牌中创建</p>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-slate-800">自动同步</div>
                <div className="text-xs text-slate-500">定期从Apifox同步测试用例和套件</div>
              </div>
              <Switch
                checked={editingConfig.syncEnabled ?? false}
                onCheckedChange={(checked) => setEditingConfig({ ...editingConfig, syncEnabled: checked })}
              />
            </div>
            {editingConfig.syncEnabled && (
              <div className="space-y-2">
                <Label>同步间隔(分钟)</Label>
                <Input
                  type="number"
                  min={5}
                  placeholder="30"
                  value={editingConfig.syncInterval || ''}
                  onChange={(e) => setEditingConfig({ ...editingConfig, syncInterval: Number(e.target.value) })}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>取消</Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={handleSaveConfig}>保存配置</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

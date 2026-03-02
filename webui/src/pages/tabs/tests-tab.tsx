import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Play, Video, CheckCircle2, XCircle, Clock, FileCode, Download } from 'lucide-react';
import { testApi } from '@/api/tests';
import type { Project, TestCase, TestSuite, TestRecording } from '@/types';

interface TestsTabProps {
  project: Project;
}

export function TestsTab({ project }: TestsTabProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [testSuites, setTestSuites] = useState<TestSuite[]>([]);
  const [recordings, setRecordings] = useState<TestRecording[]>([]);

  useEffect(() => {
    testApi.listCases(project.id).then(setTestCases);
    testApi.listSuites(project.id).then(setTestSuites);
    testApi.listRecordings(project.id).then(setRecordings);
  }, [project.id]);

  const stats = { total: 156, recordings: 8, passRate: 94.2 };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-slate-200"><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">测试用例总数</p><p className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</p></div><div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center"><FileCode className="w-5 h-5 text-blue-600" /></div></div><p className="text-xs text-slate-400 mt-2">本周新增 12 个</p></CardContent></Card>
        <Card className="border-slate-200"><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">Playwright录制</p><p className="text-2xl font-bold text-slate-800 mt-1">{stats.recordings}</p></div><div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center"><Video className="w-5 h-5 text-purple-600" /></div></div><p className="text-xs text-slate-400 mt-2">3个正在录制中</p></CardContent></Card>
        <Card className="border-slate-200"><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">最近通过率</p><p className="text-2xl font-bold text-slate-800 mt-1">{stats.passRate}%</p></div><div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center"><CheckCircle2 className="w-5 h-5 text-green-600" /></div></div><p className="text-xs text-green-600 mt-2">较上周 +2.1%</p></CardContent></Card>
      </div>

      <Tabs defaultValue="cases" className="w-full">
        <TabsList className="bg-slate-100"><TabsTrigger value="cases">测试用例</TabsTrigger><TabsTrigger value="suites">测试套件</TabsTrigger><TabsTrigger value="recordings">Playwright录制</TabsTrigger></TabsList>

        <TabsContent value="cases" className="mt-4">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-lg">接口测试用例</CardTitle><Button size="sm" className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />新建用例</Button></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {testCases.map((testCase) => (
                  <div key={testCase.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer group">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-medium text-slate-800">{testCase.name}</span>
                        <Badge variant="outline" className={testCase.method === 'GET' ? 'bg-green-50 text-green-700 border-green-200' : testCase.method === 'POST' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}>{testCase.method}</Badge>
                        <span className="font-mono text-sm text-slate-500">{testCase.url}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{testCase.duration}</span>
                        <span>上次运行: {testCase.lastRun}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {testCase.status === 'pass' ? <Badge className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" />通过</Badge> :
                       testCase.status === 'fail' ? <Badge className="bg-red-50 text-red-700 border-red-200"><XCircle className="w-3 h-3 mr-1" />失败</Badge> :
                       <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200"><Clock className="w-3 h-3 mr-1" />运行中</Badge>}
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">编辑</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suites" className="mt-4">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-lg">测试套件</CardTitle><Button variant="outline" size="sm"><Plus className="w-4 h-4 mr-2" />新建套件</Button></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {testSuites.map((suite) => (
                  <div key={suite.id} className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium text-slate-800">{suite.name}</span>
                      {suite.status === 'pass' ? <Badge className="bg-green-50 text-green-700 border-green-200">已通过</Badge> :
                       suite.status === 'running' ? <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200">运行中</Badge> :
                       suite.status === 'fail' ? <Badge className="bg-red-50 text-red-700 border-red-200">失败</Badge> :
                       <Badge className="bg-slate-100 text-slate-600">未运行</Badge>}
                    </div>
                    <div className="text-sm text-slate-500 mb-3">包含 {suite.count} 个测试用例</div>
                    <div className="flex items-center justify-between text-xs text-slate-400"><span>上次运行: {suite.lastRun}</span><Button variant="ghost" size="sm" className="h-6 px-2">查看</Button></div>
                  </div>
                ))}
                <div className="p-4 border border-dashed border-slate-300 rounded-lg hover:border-blue-300 hover:text-blue-600 cursor-pointer transition-all flex flex-col items-center justify-center text-slate-400">
                  <Plus className="w-8 h-8 mb-2" /><span className="text-sm font-medium">新建测试套件</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recordings" className="mt-4">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Playwright 录制中心</CardTitle>
              <Button size="sm" className={isRecording ? 'bg-slate-700' : 'bg-red-600 hover:bg-red-700'} onClick={() => setIsRecording(!isRecording)}>
                <Video className={`w-4 h-4 mr-2 ${isRecording ? '' : 'fill-current'}`} />{isRecording ? '停止录制' : '开始录制'}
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
                  <div key={recording.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center"><Video className="w-4 h-4 text-purple-600" /></div>
                      <div><div className="text-sm font-medium text-slate-800">{recording.name}</div><div className="text-xs text-slate-500">录制于 {recording.date} | {recording.steps} 步操作</div></div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8"><Play className="w-4 h-4 text-slate-600" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="w-4 h-4 text-slate-600" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

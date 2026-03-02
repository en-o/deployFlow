import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Save,
  Key,
  Bell,
  Shield,
  Database,
  Bot,
  GitBranch,
} from 'lucide-react';
import { settingsApi } from '@/api/settings';
import type { GlobalSettings } from '@/types';

export function SettingsPage() {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [notifyEnabled, setNotifyEnabled] = useState(true);

  useEffect(() => {
    settingsApi.get().then((s) => {
      setSettings(s);
      setAiEnabled(s.aiEnabled);
      setNotifyEnabled(s.notifyEnabled);
    });
  }, []);

  if (!settings) {
    return <div className="flex items-center justify-center h-full text-slate-500">加载中...</div>;
  }

  return (
    <div className="h-full overflow-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">全局设置</h1>
          <p className="text-slate-500 mt-1">配置系统级参数和集成选项</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700"><Save className="w-4 h-4 mr-2" />保存设置</Button>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="bg-slate-100 mb-6">
          <TabsTrigger value="general">通用</TabsTrigger>
          <TabsTrigger value="git">Git集成</TabsTrigger>
          <TabsTrigger value="ai">AI设置</TabsTrigger>
          <TabsTrigger value="notify">通知</TabsTrigger>
          <TabsTrigger value="security">安全</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 max-w-3xl">
          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Database className="w-5 h-5 text-slate-500" />系统配置</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>系统名称</Label><Input defaultValue={settings.systemName} /></div>
              <div className="space-y-2"><Label>构建产物保留天数</Label><Input type="number" defaultValue={settings.buildRetentionDays} /><p className="text-xs text-slate-500">超过该天数的构建产物将被自动清理</p></div>
              <div className="space-y-2"><Label>日志保留天数</Label><Input type="number" defaultValue={settings.logRetentionDays} /></div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Key className="w-5 h-5 text-slate-500" />镜像仓库</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Registry地址</Label><Input defaultValue={settings.registryUrl} /></div>
              <div className="space-y-2"><Label>命名空间</Label><Input defaultValue={settings.registryNamespace} /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="git" className="space-y-6 max-w-3xl">
          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><GitBranch className="w-5 h-5 text-slate-500" />GitHub集成</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Webhook Secret</Label><Input type="password" placeholder="输入Webhook密钥" /></div>
              <div className="space-y-2"><Label>Personal Access Token</Label><Input type="password" placeholder="输入PAT" /></div>
              <div className="p-4 bg-slate-50 rounded-lg"><p className="text-sm text-slate-600">Webhook URL: <code className="bg-slate-200 px-2 py-0.5 rounded">https://deployflow.company.com/api/webhook/github</code></p></div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><GitBranch className="w-5 h-5 text-slate-500" />Gitee集成</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>私人令牌</Label><Input type="password" placeholder="输入私人令牌" /></div>
              <div className="p-4 bg-slate-50 rounded-lg"><p className="text-sm text-slate-600">Webhook URL: <code className="bg-slate-200 px-2 py-0.5 rounded">https://deployflow.company.com/api/webhook/gitee</code></p></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai" className="space-y-6 max-w-3xl">
          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Bot className="w-5 h-5 text-slate-500" />AI功能配置</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div><div className="font-medium text-slate-800">启用AI功能</div><div className="text-sm text-slate-500">开启智能日志分析、配置优化建议等功能</div></div>
                <Switch checked={aiEnabled} onCheckedChange={setAiEnabled} />
              </div>
              {aiEnabled && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <div className="space-y-2"><Label>AI提供商</Label><Select defaultValue={settings.aiProvider}><SelectTrigger><SelectValue placeholder="选择AI提供商" /></SelectTrigger><SelectContent><SelectItem value="openai">OpenAI</SelectItem><SelectItem value="aliyun">阿里云(通义千问)</SelectItem><SelectItem value="custom">自建服务</SelectItem></SelectContent></Select></div>
                    <div className="space-y-2"><Label>API Key</Label><Input type="password" placeholder="输入API密钥" /></div>
                    <div className="space-y-2"><Label>模型</Label><Select defaultValue={settings.aiModel}><SelectTrigger><SelectValue placeholder="选择模型" /></SelectTrigger><SelectContent><SelectItem value="gpt-4">GPT-4</SelectItem><SelectItem value="gpt-3.5">GPT-3.5</SelectItem></SelectContent></Select></div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notify" className="space-y-6 max-w-3xl">
          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Bell className="w-5 h-5 text-slate-500" />通知配置</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div><div className="font-medium text-slate-800">启用通知</div><div className="text-sm text-slate-500">构建失败、部署完成等事件通知</div></div>
                <Switch checked={notifyEnabled} onCheckedChange={setNotifyEnabled} />
              </div>
              {notifyEnabled && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <div className="space-y-2"><Label>通知渠道</Label><Select defaultValue={settings.notifyChannel}><SelectTrigger><SelectValue placeholder="选择通知渠道" /></SelectTrigger><SelectContent><SelectItem value="email">邮件</SelectItem><SelectItem value="dingtalk">钉钉</SelectItem><SelectItem value="wecom">企业微信</SelectItem><SelectItem value="webhook">Webhook</SelectItem></SelectContent></Select></div>
                    <div className="space-y-2"><Label>SMTP服务器</Label><Input placeholder="smtp.company.com" /></div>
                    <div className="space-y-2"><Label>发件人邮箱</Label><Input placeholder="deploy@company.com" /></div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 max-w-3xl">
          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Shield className="w-5 h-5 text-slate-500" />安全设置</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between"><div><div className="font-medium text-slate-800">强制HTTPS</div><div className="text-sm text-slate-500">所有请求强制使用HTTPS</div></div><Switch defaultChecked={settings.forceHttps} /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><div className="font-medium text-slate-800">双因素认证</div><div className="text-sm text-slate-500">管理员账户强制开启2FA</div></div><Switch defaultChecked={settings.twoFactorAuth} /></div>
              <Separator />
              <div className="space-y-2"><Label>会话超时时间(分钟)</Label><Input type="number" defaultValue={settings.sessionTimeout} /></div>
              <div className="space-y-2"><Label>登录失败锁定次数</Label><Input type="number" defaultValue={settings.loginFailLock} /></div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

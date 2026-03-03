import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Save,
  Key,
  Bell,
  Shield,
  Database,
  Bot,
  GitBranch,
  Plus,
  Edit2,
  Trash2,
  Lock,
  Eye,
} from 'lucide-react';
import { settingsApi } from '@/api/settings';
import { envVariableApi } from '@/api/env-variables';
import type { GlobalSettings, EnvVariable } from '@/types';

export function SettingsPage() {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [notifyEnabled, setNotifyEnabled] = useState(true);

  // Env vars state
  const [globalVars, setGlobalVars] = useState<EnvVariable[]>([]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingVar, setEditingVar] = useState<Partial<EnvVariable> | null>(null);

  useEffect(() => {
    settingsApi.get().then((s) => {
      setSettings(s);
      setAiEnabled(s.aiEnabled);
      setNotifyEnabled(s.notifyEnabled);
    });
    envVariableApi.listGlobal().then(setGlobalVars);
  }, []);

  if (!settings) {
    return <div className="flex items-center justify-center h-full text-slate-500">加载中...</div>;
  }

  const openNewVarDialog = () => {
    setEditingVar({ key: '', value: '', envType: 'all', isEncrypted: false, description: '', scope: 'global' });
    setEditDialogOpen(true);
  };

  const openEditVarDialog = (v: EnvVariable) => {
    setEditingVar({ ...v });
    setEditDialogOpen(true);
  };

  const handleSaveVar = () => {
    if (!editingVar || !editingVar.key) return;
    if (editingVar.id) {
      envVariableApi.updateGlobal(editingVar.id, editingVar).then((updated) => {
        setGlobalVars(globalVars.map((v) => (v.id === updated.id ? updated : v)));
        setEditDialogOpen(false);
        setEditingVar(null);
      });
    } else {
      envVariableApi.createGlobal(editingVar).then((created) => {
        setGlobalVars([...globalVars, created]);
        setEditDialogOpen(false);
        setEditingVar(null);
      });
    }
  };

  const handleDeleteVar = (id: string) => {
    envVariableApi.deleteGlobal(id).then(() => {
      setGlobalVars(globalVars.filter((v) => v.id !== id));
    });
  };

  const envTypeBadge = (envType: string) => {
    switch (envType) {
      case 'prod': return <Badge className="bg-red-50 text-red-700 border-red-200">生产</Badge>;
      case 'test': return <Badge className="bg-blue-50 text-blue-700 border-blue-200">测试</Badge>;
      default: return <Badge className="bg-slate-50 text-slate-700 border-slate-200">全部</Badge>;
    }
  };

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
          <TabsTrigger value="env-vars">环境变量</TabsTrigger>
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

        {/* ===== Environment Variables Tab ===== */}
        <TabsContent value="env-vars" className="space-y-6 max-w-4xl">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2"><Key className="w-5 h-5 text-slate-500" />全局环境变量</CardTitle>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={openNewVarDialog}><Plus className="w-4 h-4 mr-2" />新增全局变量</Button>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-sm text-blue-800">
                全局变量对所有项目生效，项目可在环境变量tab中覆盖全局设置。
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>变量名</TableHead>
                    <TableHead>环境类型</TableHead>
                    <TableHead>加密</TableHead>
                    <TableHead>描述</TableHead>
                    <TableHead>更新时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {globalVars.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-mono font-medium text-slate-800">{v.key}</TableCell>
                      <TableCell>{envTypeBadge(v.envType)}</TableCell>
                      <TableCell>
                        {v.isEncrypted ? (
                          <span className="flex items-center gap-1 text-amber-600"><Lock className="w-3.5 h-3.5" />加密</span>
                        ) : (
                          <span className="flex items-center gap-1 text-slate-400"><Eye className="w-3.5 h-3.5" />明文</span>
                        )}
                      </TableCell>
                      <TableCell className="text-slate-500 text-sm">{v.description || '-'}</TableCell>
                      <TableCell className="text-slate-400 text-sm">{v.updatedAt}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEditVarDialog(v)}>
                            <Edit2 className="w-4 h-4 text-slate-500" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDeleteVar(v.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {globalVars.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-slate-400 py-8">暂无全局环境变量，点击"新增全局变量"添加</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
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

      {/* ===== Edit/Create Global Var Dialog ===== */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingVar?.id ? '编辑全局变量' : '新增全局变量'}</DialogTitle>
            <DialogDescription>全局变量对所有项目生效，项目可覆盖全局值</DialogDescription>
          </DialogHeader>
          {editingVar && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>变量名</Label>
                <Input
                  placeholder="例如: REDIS_HOST"
                  value={editingVar.key || ''}
                  onChange={(e) => setEditingVar({ ...editingVar, key: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>变量值</Label>
                <Input
                  type={editingVar.isEncrypted ? 'password' : 'text'}
                  placeholder="输入变量值"
                  value={editingVar.value || ''}
                  onChange={(e) => setEditingVar({ ...editingVar, value: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>环境类型</Label>
                  <Select value={editingVar.envType || 'all'} onValueChange={(v) => setEditingVar({ ...editingVar, envType: v as 'all' | 'test' | 'prod' })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部环境</SelectItem>
                      <SelectItem value="test">仅测试</SelectItem>
                      <SelectItem value="prod">仅生产</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                  <div>
                    <Label className="text-sm font-medium">加密存储</Label>
                    <p className="text-xs text-slate-500">敏感信息建议加密</p>
                  </div>
                  <Switch
                    checked={editingVar.isEncrypted ?? false}
                    onCheckedChange={(checked) => setEditingVar({ ...editingVar, isEncrypted: checked })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>描述</Label>
                <Input
                  placeholder="变量用途说明"
                  value={editingVar.description || ''}
                  onChange={(e) => setEditingVar({ ...editingVar, description: e.target.value })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSaveVar}>
              {editingVar?.id ? '保存修改' : '创建变量'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

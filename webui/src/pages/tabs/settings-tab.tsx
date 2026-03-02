import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { AlertTriangle, Trash2, Save, GitBranch, Bell, Shield } from 'lucide-react';
import type { Project } from '@/types';

interface SettingsTabProps {
  project: Project;
}

export function SettingsTab({ project }: SettingsTabProps) {
  const [autoDeploy, setAutoDeploy] = useState(false);
  const [notifyOnFail, setNotifyOnFail] = useState(true);
  const [requireApproval, setRequireApproval] = useState(true);

  return (
    <div className="space-y-6 max-w-3xl">
      <Card className="border-slate-200">
        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><GitBranch className="w-5 h-5 text-slate-500" />基本信息</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="name">项目名称</Label><Input id="name" defaultValue={project.name} /></div>
            <div className="space-y-2"><Label htmlFor="tech">技术栈</Label><Input id="tech" defaultValue={project.techStack.join(', ')} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="description">项目描述</Label><Input id="description" defaultValue={project.description} /></div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Shield className="w-5 h-5 text-slate-500" />部署配置</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between"><div><div className="font-medium text-slate-800">自动部署</div><div className="text-sm text-slate-500">代码推送到主分支时自动触发部署</div></div><Switch checked={autoDeploy} onCheckedChange={setAutoDeploy} /></div>
          <Separator />
          <div className="flex items-center justify-between"><div><div className="font-medium text-slate-800">生产环境审批</div><div className="text-sm text-slate-500">部署到生产环境需要人工审批</div></div><Switch checked={requireApproval} onCheckedChange={setRequireApproval} /></div>
          <Separator />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>部署策略</Label><Select defaultValue="rolling"><SelectTrigger><SelectValue placeholder="选择部署策略" /></SelectTrigger><SelectContent><SelectItem value="rolling">滚动更新</SelectItem><SelectItem value="bluegreen">蓝绿部署</SelectItem><SelectItem value="canary">金丝雀发布</SelectItem><SelectItem value="recreate">重建</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>健康检查超时(秒)</Label><Input type="number" defaultValue="60" /></div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Bell className="w-5 h-5 text-slate-500" />通知设置</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between"><div><div className="font-medium text-slate-800">构建失败通知</div><div className="text-sm text-slate-500">构建失败时发送通知</div></div><Switch checked={notifyOnFail} onCheckedChange={setNotifyOnFail} /></div>
          <Separator />
          <div className="space-y-2"><Label>通知渠道</Label><Select defaultValue="email"><SelectTrigger><SelectValue placeholder="选择通知渠道" /></SelectTrigger><SelectContent><SelectItem value="email">邮件</SelectItem><SelectItem value="webhook">Webhook</SelectItem><SelectItem value="dingtalk">钉钉</SelectItem><SelectItem value="wecom">企业微信</SelectItem></SelectContent></Select></div>
          <div className="space-y-2"><Label>通知对象</Label><Input placeholder="输入邮箱地址，多个用逗号分隔" /></div>
        </CardContent>
      </Card>

      <Card className="border-red-200">
        <CardHeader><CardTitle className="text-lg flex items-center gap-2 text-red-600"><AlertTriangle className="w-5 h-5" />危险操作</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div><div className="font-medium text-slate-800">删除项目</div><div className="text-sm text-slate-500">删除项目及其所有配置，此操作不可恢复</div></div>
            <Button variant="destructive"><Trash2 className="w-4 h-4 mr-2" />删除项目</Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end"><Button className="bg-blue-600 hover:bg-blue-700"><Save className="w-4 h-4 mr-2" />保存设置</Button></div>
    </div>
  );
}

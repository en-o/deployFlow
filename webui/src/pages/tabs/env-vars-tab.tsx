import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Plus, Search, Key, Lock, Eye, Edit2, Trash2, ArrowDownUp, Globe, FolderOpen } from 'lucide-react';
import { envVariableApi } from '@/api/env-variables';
import type { Project, EnvVariable } from '@/types';

interface EnvVarsTabProps {
  project: Project;
}

export function EnvVarsTab({ project }: EnvVarsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [envFilter, setEnvFilter] = useState<'all' | 'test' | 'prod'>('all');
  const [viewTab, setViewTab] = useState<'project' | 'global' | 'merged'>('project');
  const [projectVars, setProjectVars] = useState<EnvVariable[]>([]);
  const [globalVars, setGlobalVars] = useState<EnvVariable[]>([]);
  const [mergedVars, setMergedVars] = useState<EnvVariable[]>([]);

  useEffect(() => {
    envVariableApi.list({ scope: 'project', projectId: project.id }).then(setProjectVars);
    envVariableApi.listGlobal().then(setGlobalVars);
    envVariableApi.listMerged(project.id).then(setMergedVars);
  }, [project.id]);

  const getDisplayVars = () => {
    let vars: EnvVariable[] = [];
    switch (viewTab) {
      case 'project': vars = projectVars; break;
      case 'global': vars = globalVars; break;
      case 'merged': vars = mergedVars; break;
    }
    return vars.filter((v) => {
      const matchesSearch = v.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           (v.description?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      const matchesEnv = envFilter === 'all' || v.envType === 'all' || v.envType === envFilter;
      return matchesSearch && matchesEnv;
    });
  };

  const filteredVars = getDisplayVars();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold text-slate-800">环境变量</h2><p className="text-sm text-slate-500">管理项目的运行时配置，支持全局变量继承和覆盖</p></div>
        {viewTab === 'project' && (
          <div className="flex gap-2">
            <Button variant="outline"><ArrowDownUp className="w-4 h-4 mr-2" />覆盖全局变量</Button>
            <Button className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />新增变量</Button>
          </div>
        )}
      </div>

      <Tabs value={viewTab} onValueChange={(v) => setViewTab(v as 'project' | 'global' | 'merged')}>
        <TabsList>
          <TabsTrigger value="project" className="gap-1.5"><FolderOpen className="w-4 h-4" />项目变量</TabsTrigger>
          <TabsTrigger value="global" className="gap-1.5"><Globe className="w-4 h-4" />全局变量（只读）</TabsTrigger>
          <TabsTrigger value="merged" className="gap-1.5"><ArrowDownUp className="w-4 h-4" />合并视图</TabsTrigger>
        </TabsList>

        <TabsContent value={viewTab} className="mt-4">
          <Card className="border-slate-200 mb-4">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input placeholder="搜索变量名..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                  <Button variant={envFilter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setEnvFilter('all')} className={envFilter === 'all' ? 'bg-blue-600' : ''}>全部环境</Button>
                  <Button variant={envFilter === 'test' ? 'default' : 'outline'} size="sm" onClick={() => setEnvFilter('test')} className={envFilter === 'test' ? 'bg-green-600' : ''}>测试环境</Button>
                  <Button variant={envFilter === 'prod' ? 'default' : 'outline'} size="sm" onClick={() => setEnvFilter('prod')} className={envFilter === 'prod' ? 'bg-purple-600' : ''}>生产环境</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {viewTab === 'global' && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800 flex items-center gap-2">
              <Globe className="w-4 h-4" />全局变量在此只读展示，如需修改请前往「全局设置」管理
            </div>
          )}

          <Card className="border-slate-200">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="w-12"></TableHead>
                    <TableHead>变量名</TableHead>
                    <TableHead>来源</TableHead>
                    <TableHead>环境</TableHead>
                    <TableHead>加密状态</TableHead>
                    <TableHead>更新时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVars.map((variable) => (
                    <TableRow key={variable.id} className={`hover:bg-slate-50 ${variable.isOverridden ? 'opacity-50 line-through' : ''} ${variable.inheritedFrom ? 'bg-blue-50/30' : ''}`}>
                      <TableCell><Key className="w-4 h-4 text-slate-400" /></TableCell>
                      <TableCell>
                        <div>
                          <div className="font-mono text-sm font-medium text-slate-700">{variable.key}</div>
                          {variable.description && <div className="text-xs text-slate-500">{variable.description}</div>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className={variable.scope === 'global' ? 'bg-slate-100 text-slate-700' : 'bg-blue-50 text-blue-700 border-blue-200'}>
                            {variable.scope === 'global' ? '全局' : '项目'}
                          </Badge>
                          {variable.inheritedFrom && (
                            <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 text-xs">覆盖</Badge>
                          )}
                          {variable.isOverridden && (
                            <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 text-xs">已被覆盖</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={variable.envType === 'all' ? 'bg-slate-100 text-slate-700' : variable.envType === 'test' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-purple-50 text-purple-700 border-purple-200'}>
                          {variable.envType === 'all' ? '全部' : variable.envType === 'test' ? '测试' : '生产'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {variable.isEncrypted ? (
                          <div className="flex items-center gap-1 text-green-600 text-sm"><Lock className="w-3 h-3" /><span>AES-256</span></div>
                        ) : (
                          <span className="text-slate-500 text-sm">明文</span>
                        )}
                      </TableCell>
                      <TableCell className="text-slate-500 text-sm">{variable.updatedAt}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="w-4 h-4 text-slate-400" /></Button>
                          {viewTab !== 'global' && !variable.isOverridden && (
                            <>
                              <Button variant="ghost" size="icon" className="h-8 w-8"><Edit2 className="w-4 h-4 text-slate-400" /></Button>
                              {variable.scope === 'project' && <Button variant="ghost" size="icon" className="h-8 w-8"><Trash2 className="w-4 h-4 text-slate-400" /></Button>}
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-0.5"><span className="text-blue-600 text-xs font-bold">i</span></div>
        <div className="text-sm text-blue-800">
          <p className="font-medium mb-1">关于环境变量分层</p>
          <ul className="space-y-1 text-blue-700 text-xs">
            <li>· 全局变量对所有项目生效，项目变量可覆盖全局设置</li>
            <li>· 合并视图中标注了变量来源和覆盖关系</li>
            <li>· 敏感信息建议开启加密，部署时自动解密注入</li>
            <li>· 修改环境变量后需要重新部署才能生效</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

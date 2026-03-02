import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  ChevronDown,
  Terminal,
  Database,
  Package,
  TestTube,
  Rocket,
  GitBranch,
  Server,
} from 'lucide-react';
import { pipelineApi } from '@/api/pipelines';
import type { Project, PipelineStage } from '@/types';

interface PipelineTabProps {
  project: Project;
}

const stageIcons: Record<string, React.ElementType> = {
  env_check: Database,
  build: Package,
  deploy: Rocket,
  test: TestTube,
  approval: CheckCircle2,
};

const stageStatusConfig = {
  pending: { bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-400', icon: 'text-slate-400' },
  running: { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-700', icon: 'text-blue-600' },
  success: { bg: 'bg-green-50', border: 'border-green-400', text: 'text-green-700', icon: 'text-green-600' },
  failed: { bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-700', icon: 'text-red-600' },
  skipped: { bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-400', icon: 'text-slate-400' },
};

export function PipelineTab({ project }: PipelineTabProps) {
  const [selectedEnv, setSelectedEnv] = useState<'test' | 'staging' | 'prod'>('test');
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const [stages, setStages] = useState<PipelineStage[]>([]);

  useEffect(() => {
    pipelineApi.list(project.id).then((pipelines) => {
      if (pipelines.length > 0) {
        setStages(pipelines[0].stages);
      }
    });
  }, [project.id]);

  const completedStages = stages.filter((s) => s.status === 'success').length;
  const progress = stages.length > 0 ? (completedStages / stages.length) * 100 : 0;

  const toggleStage = (stageId: string) => {
    setExpandedStage(expandedStage === stageId ? null : stageId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <label className="text-sm text-slate-500 mb-1 block">部署环境</label>
            <Select value={selectedEnv} onValueChange={(v) => setSelectedEnv(v as 'test' | 'staging' | 'prod')}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="test">测试环境</SelectItem>
                <SelectItem value="staging">预发布环境</SelectItem>
                <SelectItem value="prod">生产环境</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="pt-6">
            <Badge variant="outline" className={selectedEnv === 'prod' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}>
              {selectedEnv === 'prod' ? '⚠️ 生产环境' : selectedEnv === 'staging' ? '预发布环境' : '测试环境'}
            </Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><RotateCcw className="w-4 h-4 mr-2" />重置</Button>
          <Button className="bg-blue-600 hover:bg-blue-700"><Play className="w-4 h-4 mr-2" />开始部署</Button>
        </div>
      </div>

      <Card className="border-slate-200">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div><h3 className="font-medium text-slate-800">部署进度</h3><p className="text-sm text-slate-500">{completedStages}/{stages.length} 个阶段已完成</p></div>
            <div className="text-right"><span className="text-2xl font-bold text-slate-800">{Math.round(progress)}%</span></div>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader><CardTitle className="text-lg">部署编排</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {stages.map((stage, index) => {
              const Icon = stageIcons[stage.type];
              const status = stageStatusConfig[stage.status];
              const isExpanded = expandedStage === stage.id;
              const isLast = index === stages.length - 1;

              return (
                <div key={stage.id}>
                  <div
                    className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${
                      stage.status === 'running' ? 'border-blue-300 bg-blue-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                    onClick={() => toggleStage(stage.id)}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${status.bg} ${status.border}`}>
                      {stage.status === 'running' ? (
                        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      ) : stage.status === 'success' ? (
                        <CheckCircle2 className={`w-5 h-5 ${status.icon}`} />
                      ) : stage.status === 'failed' ? (
                        <XCircle className={`w-5 h-5 ${status.icon}`} />
                      ) : (
                        <Clock className={`w-5 h-5 ${status.icon}`} />
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-800">{stage.name}</span>
                        {stage.repositoryId && (
                          <Badge variant="outline" className="text-xs"><GitBranch className="w-3 h-3 mr-1" />{project.repositories.find(r => r.id === stage.repositoryId)?.name}</Badge>
                        )}
                        {stage.targetHosts && (
                          <Badge variant="outline" className="text-xs"><Server className="w-3 h-3 mr-1" />{stage.targetHosts.join(', ')}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Icon className="w-3 h-3" />{stage.type === 'env_check' ? '环境检查' : stage.type === 'build' ? '构建' : stage.type === 'deploy' ? '部署' : stage.type === 'test' ? '测试' : '审批'}</span>
                        {stage.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{stage.duration}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {stage.status === 'pending' && selectedEnv === 'prod' && stage.type === 'approval' && (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700"><CheckCircle2 className="w-4 h-4 mr-1" />审批通过</Button>
                      )}
                      <Badge variant="outline" className={
                        stage.status === 'success' ? 'bg-green-50 text-green-700 border-green-200' :
                        stage.status === 'running' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        stage.status === 'failed' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-slate-50 text-slate-600'
                      }>
                        {stage.status === 'success' ? '成功' : stage.status === 'running' ? '运行中' : stage.status === 'failed' ? '失败' : '等待中'}
                      </Badge>
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                    </div>
                  </div>

                  {isExpanded && stage.status !== 'pending' && (
                    <div className="ml-14 mt-2 p-4 bg-slate-900 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-slate-400 flex items-center gap-1"><Terminal className="w-3 h-3" />执行日志</span>
                        <Button variant="ghost" size="sm" className="h-6 text-slate-400 hover:text-white">复制</Button>
                      </div>
                      <pre className="text-xs text-slate-300 font-mono overflow-auto max-h-32">
                        {stage.status === 'running' ? (
                          <>{`$ docker build -t ${project.name}:${project.version} .\nSending build context to Docker daemon  12.5MB\nStep 1/10 : FROM openjdk:17-jdk-slim\n=> Building...`}</>
                        ) : stage.status === 'success' ? (
                          <>{`$ docker build -t ${project.name}:${project.version} .\nSuccessfully built a1b2c3d4e5f6\n✓ Build completed in ${stage.duration}`}</>
                        ) : (
                          <>{`Error: Build failed\nnpm ERR! code ELIFECYCLE\nnpm ERR! errno 1`}</>
                        )}
                      </pre>
                    </div>
                  )}

                  {!isLast && (
                    <div className="ml-9 my-1 flex items-center">
                      <div className={`w-0.5 h-4 ${stage.status === 'success' ? 'bg-green-400' : 'bg-slate-200'}`} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {selectedEnv === 'prod' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-800">
            <p className="font-medium mb-1">生产环境部署流程</p>
            <ol className="space-y-1 text-yellow-700 text-xs list-decimal list-inside">
              <li>首先在测试环境验证所有功能</li>
              <li>通过Playwright自动化测试</li>
              <li>提交生产环境部署审批</li>
              <li>审批通过后自动迁移到生产环境</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

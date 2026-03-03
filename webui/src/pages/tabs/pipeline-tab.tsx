import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Terminal,
  Database,
  Package,
  TestTube,
  Rocket,
  GitBranch,
  Server,
  Settings,
  Trash2,
  Plus,
  Pencil,
  Info,
  Copy,
  MoreVertical,
  Zap,
  FileDown,
  FileUp,
  LayoutTemplate,
  Shield,
  EyeOff,
  Bell,
  SkipForward,
  StopCircle,
  Undo2,
  History,
  CheckSquare,
  Search,
  Globe,
  ArrowRightLeft,
} from 'lucide-react';
import { pipelineApi } from '@/api/pipelines';
import { hostApi } from '@/api/hosts';
import type { Project, PipelineStage, StageTemplate, Host, PipelineTemplate, PreflightCheckResult } from '@/types';

interface PipelineTabProps {
  project: Project;
}

const stageIcons: Record<string, React.ElementType> = {
  env_check: Database,
  build: Package,
  deploy: Rocket,
  test: TestTube,
  approval: CheckCircle2,
  nginx_config: Globe,
  prod_migration: ArrowRightLeft,
};

const stageTypeLabels: Record<string, string> = {
  env_check: '环境检查',
  build: '构建',
  deploy: '部署',
  test: '测试',
  approval: '审批',
  nginx_config: 'Nginx配置',
  prod_migration: '生产迁移',
};

const stageStatusConfig = {
  pending: { bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-400', icon: 'text-slate-400' },
  running: { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-700', icon: 'text-blue-600' },
  success: { bg: 'bg-green-50', border: 'border-green-400', text: 'text-green-700', icon: 'text-green-600' },
  failed: { bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-700', icon: 'text-red-600' },
  skipped: { bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-400', icon: 'text-slate-400' },
};

const failureStrategyLabels: Record<string, string> = {
  abort: '中止流水线',
  continue: '继续执行',
  retry: '重试',
};

const errorTypeLabels: Record<string, string> = {
  timeout: '超时',
  command_failed: '命令执行失败',
  health_check_failed: '健康检查失败',
  connection_error: '连接错误',
  unknown: '未知错误',
};

const PIPELINE_ID = 'p1';

// ---- Parallel group helper ----
interface StageGroup {
  parallelGroup?: string;
  stages: PipelineStage[];
}

function groupStages(stages: PipelineStage[]): StageGroup[] {
  const groups: StageGroup[] = [];
  let i = 0;
  while (i < stages.length) {
    const stage = stages[i];
    if (stage.parallelGroup) {
      const group: StageGroup = { parallelGroup: stage.parallelGroup, stages: [stage] };
      let j = i + 1;
      while (j < stages.length && stages[j].parallelGroup === stage.parallelGroup) {
        group.stages.push(stages[j]);
        j++;
      }
      groups.push(group);
      i = j;
    } else {
      groups.push({ stages: [stage] });
      i++;
    }
  }
  return groups;
}

/** Build config summary badges for a stage */
function getStageSummaryItems(stage: PipelineStage, _project: Project, hosts: Host[]): string[] {
  const items: string[] = [];

  switch (stage.type) {
    case 'build': {
      const repoCount = stage.repositoryIds?.length || 0;
      if (repoCount > 0) items.push(`${repoCount}个仓库`);
      if (stage.buildHost) {
        const host = hosts.find((h) => h.id === stage.buildHost);
        items.push(`构建主机: ${host?.name || stage.buildHost}`);
      }
      break;
    }
    case 'deploy': {
      const repoCount = stage.repositoryIds?.length || 0;
      if (repoCount > 0) items.push(`${repoCount}个仓库`);
      if (stage.targetHosts && stage.targetHosts.length > 0) items.push(`${stage.targetHosts.length}台主机`);
      if (stage.rollbackOnFail) items.push('自动回滚');
      break;
    }
    case 'test': {
      const suiteCount = stage.testSuiteIds?.length || 0;
      if (suiteCount > 0) items.push(`${suiteCount}个套件`);
      if (stage.playwrightConfigId) items.push('Playwright');
      break;
    }
    case 'approval':
      if (stage.approvers && stage.approvers.length > 0) items.push(`${stage.approvers.length} 位审批人`);
      if (stage.approvalTimeout) items.push(`超时 ${stage.approvalTimeout}h`);
      break;
    case 'env_check':
      if (stage.checkItems && stage.checkItems.length > 0) items.push(`${stage.checkItems.length} 项检查`);
      break;
    case 'nginx_config':
      if (stage.nginxAction) items.push(stage.nginxAction === 'full_push' ? '完整推送' : '仅重载');
      if (stage.nginxHostId) items.push(`主机: ${stage.nginxHostId}`);
      break;
    case 'prod_migration':
      if (stage.sourceEnvironment && stage.targetEnvironment) items.push(`${stage.sourceEnvironment} → ${stage.targetEnvironment}`);
      if (stage.migrationStrategy) items.push(stage.migrationStrategy === 'image_promote' ? '镜像提升' : '重新构建');
      if (stage.requireBackup) items.push('需备份');
      break;
  }

  // Common
  if (stage.timeout) items.push(`超时 ${stage.timeout}s`);
  if (stage.failureStrategy && stage.failureStrategy !== 'abort') items.push(failureStrategyLabels[stage.failureStrategy]);

  return items;
}

export function PipelineTab({ project }: PipelineTabProps) {
  const [mode, setMode] = useState<'run' | 'edit'>('run');
  const [selectedEnv, setSelectedEnv] = useState<'test' | 'staging' | 'prod'>('test');
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [templates, setTemplates] = useState<StageTemplate[]>([]);
  const [hosts, setHosts] = useState<Host[]>([]);

  // Config dialog state
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null);
  const [editForm, setEditForm] = useState<Partial<PipelineStage>>({});

  // New states for enhanced features
  const [pipelineTemplates, setPipelineTemplates] = useState<PipelineTemplate[]>([]);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [templateConfirmId, setTemplateConfirmId] = useState<string | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [quickDeployDialogOpen, setQuickDeployDialogOpen] = useState(false);
  const [quickDeployForm, setQuickDeployForm] = useState({ repositoryId: '', branch: 'main', targetHosts: [] as string[] });
  const [preflightDialogOpen, setPreflightDialogOpen] = useState(false);
  const [preflightResult, setPreflightResult] = useState<PreflightCheckResult | null>(null);
  const [selectiveMode, setSelectiveMode] = useState(false);
  const [selectedStageIds, setSelectedStageIds] = useState<Set<string>>(new Set());
  const [rollbackHistory, setRollbackHistory] = useState<{ id: string; stageId: string; stageName: string; rolledBackAt: string; previousVersion: string; rollbackCommand: string; status: 'success' | 'failed' }[]>([]);
  const [rollbackHistoryOpen, setRollbackHistoryOpen] = useState(false);

  useEffect(() => {
    pipelineApi.list(project.id).then((pipelines) => {
      if (pipelines.length > 0) {
        setStages(pipelines[0].stages);
      }
    });
    pipelineApi.getStageTemplates().then(setTemplates);
    pipelineApi.getPipelineTemplates().then(setPipelineTemplates);
    hostApi.list().then(setHosts);
  }, [project.id]);

  const completedStages = stages.filter((s) => s.status === 'success').length;
  const progress = stages.length > 0 ? (completedStages / stages.length) * 100 : 0;
  const stageGroups = useMemo(() => groupStages(stages), [stages]);

  const toggleStage = (stageId: string) => {
    setExpandedStage(expandedStage === stageId ? null : stageId);
  };

  // Edit mode handlers
  const handleAddStage = (template: StageTemplate) => {
    const newStage: PipelineStage = {
      id: `s-new-${Date.now()}`,
      name: template.label,
      type: template.type,
      status: 'pending',
      order: stages.length,
      enabled: true,
    };
    pipelineApi.addStage(PIPELINE_ID, newStage).then((created) => {
      setStages([...stages, created]);
    });
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newStages = [...stages];
    [newStages[index - 1], newStages[index]] = [newStages[index], newStages[index - 1]];
    newStages.forEach((s, i) => (s.order = i));
    setStages(newStages);
    pipelineApi.reorderStages(PIPELINE_ID, newStages.map((s) => s.id));
  };

  const handleMoveDown = (index: number) => {
    if (index === stages.length - 1) return;
    const newStages = [...stages];
    [newStages[index], newStages[index + 1]] = [newStages[index + 1], newStages[index]];
    newStages.forEach((s, i) => (s.order = i));
    setStages(newStages);
    pipelineApi.reorderStages(PIPELINE_ID, newStages.map((s) => s.id));
  };

  const handleRemoveStage = (stageId: string) => {
    pipelineApi.removeStage(PIPELINE_ID, stageId).then(() => {
      const newStages = stages.filter((s) => s.id !== stageId);
      newStages.forEach((s, i) => (s.order = i));
      setStages(newStages);
    });
  };

  const handleToggleEnabled = (stageId: string, enabled: boolean) => {
    pipelineApi.updateStage(PIPELINE_ID, stageId, { enabled }).then(() => {
      setStages(stages.map((s) => (s.id === stageId ? { ...s, enabled } : s)));
    });
  };

  const handleCloneStage = (stageId: string) => {
    pipelineApi.cloneStage(PIPELINE_ID, stageId).then((cloned) => {
      setStages([...stages, cloned]);
    });
  };

  const handleApplyTemplate = (templateId: string) => {
    pipelineApi.applyTemplate(PIPELINE_ID, templateId).then((newStages) => {
      setStages(newStages);
      setTemplateDialogOpen(false);
      setTemplateConfirmId(null);
    });
  };

  const handleExport = () => {
    pipelineApi.exportPipeline(PIPELINE_ID).then((data) => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pipeline-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  const handleImport = () => {
    try {
      const data = JSON.parse(importText);
      pipelineApi.importPipeline(PIPELINE_ID, data).then((newStages) => {
        setStages(newStages);
        setImportDialogOpen(false);
        setImportText('');
      });
    } catch {
      // invalid JSON
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImportText(ev.target?.result as string);
    };
    reader.readAsText(file);
  };

  const handleQuickDeploy = () => {
    pipelineApi.quickDeploy(quickDeployForm).then((pipeline) => {
      setStages(pipeline.stages);
      setQuickDeployDialogOpen(false);
      setQuickDeployForm({ repositoryId: '', branch: 'main', targetHosts: [] });
      setMode('run');
    });
  };

  const handlePreflight = () => {
    pipelineApi.preflight(PIPELINE_ID).then((result) => {
      setPreflightResult(result);
      setPreflightDialogOpen(true);
    });
  };

  const handleIntervene = useCallback((action: Parameters<typeof pipelineApi.intervene>[1]) => {
    pipelineApi.intervene(PIPELINE_ID, action).then((updatedStages) => {
      setStages(updatedStages);
    });
  }, []);

  const handleSelectiveExecute = () => {
    pipelineApi.executeSelective(PIPELINE_ID, Array.from(selectedStageIds)).then((pipeline) => {
      setStages(pipeline.stages);
      setSelectiveMode(false);
      setSelectedStageIds(new Set());
    });
  };

  const handleLoadRollbackHistory = () => {
    pipelineApi.getRollbackHistory(PIPELINE_ID).then((history) => {
      setRollbackHistory(history);
      setRollbackHistoryOpen(true);
    });
  };

  const toggleSelectiveStage = (stageId: string) => {
    setSelectedStageIds((prev) => {
      const next = new Set(prev);
      if (next.has(stageId)) next.delete(stageId);
      else next.add(stageId);
      return next;
    });
  };

  const openConfigDialog = (stage: PipelineStage) => {
    setEditingStage(stage);
    setEditForm({
      name: stage.name,
      description: stage.description || '',
      repositoryIds: stage.repositoryIds || [],
      targetHosts: stage.targetHosts || [],
      requiredEnv: stage.requiredEnv || '',
      // build
      buildHost: stage.buildHost || '',
      // deploy
      rollbackOnFail: stage.rollbackOnFail ?? false,
      // test
      testSuiteIds: stage.testSuiteIds || [],
      playwrightConfigId: stage.playwrightConfigId || '',
      // approval
      approvers: stage.approvers || [],
      approvalTimeout: stage.approvalTimeout,
      // env_check
      checkItems: stage.checkItems || [],
      // nginx_config
      nginxConfigId: stage.nginxConfigId || '',
      nginxAction: stage.nginxAction || 'full_push',
      nginxHostId: stage.nginxHostId || '',
      // prod_migration
      sourceEnvironment: stage.sourceEnvironment || 'test',
      targetEnvironment: stage.targetEnvironment || 'prod',
      migrationStrategy: stage.migrationStrategy || 'image_promote',
      requireBackup: stage.requireBackup ?? false,
      backupCommand: stage.backupCommand || '',
      // common
      timeout: stage.timeout,
      failureStrategy: stage.failureStrategy,
      retryCount: stage.retryCount,
      condition: stage.condition || '',
      // notification & dependency
      notifyOnFailure: stage.notifyOnFailure || [],
      notifyChannels: stage.notifyChannels || [],
      parallelGroup: stage.parallelGroup || '',
      dependsOn: stage.dependsOn || [],
    });
    setConfigDialogOpen(true);
  };

  const updateEditForm = (updates: Partial<PipelineStage>) => {
    setEditForm((prev) => ({ ...prev, ...updates }));
  };

  const handleSaveConfig = () => {
    if (!editingStage) return;
    const cleaned: Partial<PipelineStage> = { ...editForm };
    for (const [key, value] of Object.entries(cleaned)) {
      if (value === '' || value === undefined) {
        (cleaned as Record<string, unknown>)[key] = undefined;
      }
    }
    if (cleaned.notifyOnFailure && cleaned.notifyOnFailure.length === 0) cleaned.notifyOnFailure = undefined;
    if (cleaned.notifyChannels && cleaned.notifyChannels.length === 0) cleaned.notifyChannels = undefined;
    if (cleaned.dependsOn && cleaned.dependsOn.length === 0) cleaned.dependsOn = undefined;
    if (!cleaned.parallelGroup) cleaned.parallelGroup = undefined;
    if (cleaned.repositoryIds && cleaned.repositoryIds.length === 0) cleaned.repositoryIds = undefined;
    if (cleaned.testSuiteIds && cleaned.testSuiteIds.length === 0) cleaned.testSuiteIds = undefined;

    pipelineApi.updateStage(PIPELINE_ID, editingStage.id, cleaned).then(() => {
      setStages(stages.map((s) => (s.id === editingStage.id ? { ...s, ...cleaned } : s)));
      setConfigDialogOpen(false);
      setEditingStage(null);
    });
  };

  const toggleTargetHost = (hostName: string) => {
    const current = editForm.targetHosts || [];
    const updated = current.includes(hostName) ? current.filter((h) => h !== hostName) : [...current, hostName];
    updateEditForm({ targetHosts: updated });
  };

  const toggleRepositoryId = (repoId: string) => {
    const current = editForm.repositoryIds || [];
    const updated = current.includes(repoId) ? current.filter((id) => id !== repoId) : [...current, repoId];
    updateEditForm({ repositoryIds: updated });
  };

  const toggleNotifyChannel = (channel: 'email' | 'webhook' | 'dingtalk') => {
    const current = editForm.notifyChannels || [];
    const updated = current.includes(channel) ? current.filter((c) => c !== channel) : [...current, channel];
    updateEditForm({ notifyChannels: updated });
  };

  const toggleDependsOn = (stageId: string) => {
    const current = editForm.dependsOn || [];
    const updated = current.includes(stageId) ? current.filter((id) => id !== stageId) : [...current, stageId];
    updateEditForm({ dependsOn: updated });
  };

  const toggleQuickDeployHost = (hostName: string) => {
    setQuickDeployForm((prev) => ({
      ...prev,
      targetHosts: prev.targetHosts.includes(hostName)
        ? prev.targetHosts.filter((h) => h !== hostName)
        : [...prev.targetHosts, hostName],
    }));
  };

  // ---- Render helpers ----
  const renderFailureStrategyIcon = (stage: PipelineStage) => {
    if (!stage.failureStrategy) return null;
    switch (stage.failureStrategy) {
      case 'abort':
        return <Tooltip><TooltipTrigger><Badge variant="outline" className="text-xs bg-red-50 text-red-600 border-red-200">中止</Badge></TooltipTrigger><TooltipContent>失败时中止流水线</TooltipContent></Tooltip>;
      case 'continue':
        return <Tooltip><TooltipTrigger><Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700 border-yellow-200">继续</Badge></TooltipTrigger><TooltipContent>失败时继续执行</TooltipContent></Tooltip>;
      case 'retry':
        return <Tooltip><TooltipTrigger><Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200">重试{stage.retryCount ? `x${stage.retryCount}` : ''}</Badge></TooltipTrigger><TooltipContent>失败时重试 {stage.retryCount || 1} 次</TooltipContent></Tooltip>;
    }
  };

  const renderPreplanBadges = (stage: PipelineStage) => {
    const badges: React.ReactNode[] = [];
    if (stage.type === 'deploy') {
      if (stage.rollbackOnFail) {
        badges.push(<Badge key="rb" variant="outline" className="text-xs bg-green-50 text-green-600 border-green-200">自动回滚</Badge>);
      }
    }
    if (stage.notifyOnFailure && stage.notifyOnFailure.length > 0) {
      badges.push(
        <Tooltip key="notify">
          <TooltipTrigger>
            <Badge variant="outline" className="text-xs bg-slate-50 text-slate-600 border-slate-200">
              <Bell className="w-3 h-3 mr-1" />{stage.notifyOnFailure.length}人
            </Badge>
          </TooltipTrigger>
          <TooltipContent>失败通知: {stage.notifyOnFailure.join(', ')}</TooltipContent>
        </Tooltip>
      );
    }
    return badges;
  };

  const renderDependsOnLabel = (stage: PipelineStage) => {
    if (!stage.dependsOn || stage.dependsOn.length === 0) return null;
    const depNames = stage.dependsOn.map((depId) => {
      const dep = stages.find((s) => s.id === depId);
      return dep ? dep.name : depId;
    });
    return <span className="text-xs text-purple-600">依赖: {depNames.join(', ')}</span>;
  };

  const renderTimeoutProgress = (stage: PipelineStage) => {
    if (stage.status !== 'running' || !stage.timeout || !stage.startedAt) return null;
    const started = new Date(stage.startedAt).getTime();
    const now = Date.now();
    const elapsed = (now - started) / 1000;
    const pct = Math.min((elapsed / stage.timeout) * 100, 100);
    const isWarning = pct >= 80;
    const isTimeout = pct >= 100;
    return (
      <div className="mt-2">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className={isTimeout ? 'text-red-600 font-medium' : isWarning ? 'text-yellow-600' : 'text-slate-500'}>
            {isTimeout ? '已超时' : `${Math.round(elapsed)}s / ${stage.timeout}s`}
          </span>
        </div>
        <Progress value={pct} className={`h-1.5 ${isTimeout ? '[&>div]:bg-red-500' : isWarning ? '[&>div]:bg-yellow-500' : ''}`} />
      </div>
    );
  };

  const renderInterventionPanel = (stage: PipelineStage) => {
    if (stage.status !== 'failed') return null;
    return (
      <div className="ml-14 mt-2 p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <XCircle className="w-5 h-5 text-red-600" />
          <span className="font-medium text-red-800">阶段失败: {stage.name}</span>
        </div>
        {stage.errorType && (
          <div className="text-sm text-red-700 mb-1">
            <span className="font-medium">错误类型:</span> {errorTypeLabels[stage.errorType] || stage.errorType}
          </div>
        )}
        {stage.errorMessage && (
          <div className="text-sm text-red-700 mb-1">
            <span className="font-medium">错误信息:</span> {stage.errorMessage}
          </div>
        )}
        {stage.duration && (
          <div className="text-sm text-red-700 mb-3">
            <span className="font-medium">已运行:</span> {stage.duration}
          </div>
        )}
        <div className="flex flex-wrap gap-2 mb-3">
          <Button size="sm" variant="outline" className="bg-white" onClick={() => handleIntervene({ type: 'retry', stageId: stage.id })}>
            <RotateCcw className="w-3 h-3 mr-1" />重试
          </Button>
          <Button size="sm" variant="outline" className="bg-white" onClick={() => handleIntervene({ type: 'skip', stageId: stage.id })}>
            <SkipForward className="w-3 h-3 mr-1" />跳过
          </Button>
          <Button size="sm" variant="outline" className="bg-white" onClick={() => handleIntervene({ type: 'force_continue', stageId: stage.id })}>
            <Play className="w-3 h-3 mr-1" />强制继续
          </Button>
          <Button size="sm" variant="outline" className="bg-white text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleIntervene({ type: 'abort' })}>
            <StopCircle className="w-3 h-3 mr-1" />中止流水线
          </Button>
          {stage.type === 'deploy' && stage.rollbackOnFail && (
            <Button size="sm" variant="outline" className="bg-white text-orange-600 border-orange-200 hover:bg-orange-50" onClick={() => handleIntervene({ type: 'rollback', stageId: stage.id })}>
              <Undo2 className="w-3 h-3 mr-1" />回滚
            </Button>
          )}
        </div>
        <Collapsible>
          <CollapsibleTrigger className="flex items-center gap-1 text-xs text-red-600 hover:text-red-800 cursor-pointer">
            <ChevronRight className="w-3 h-3" />查看完整日志
          </CollapsibleTrigger>
          <CollapsibleContent>
            <pre className="mt-2 p-3 bg-slate-900 rounded-lg text-xs text-slate-300 font-mono overflow-auto max-h-32">
              {stage.log || `$ docker build -t app:latest .\nError: Build failed...\n${stage.errorMessage || 'Unknown error'}`}
            </pre>
          </CollapsibleContent>
        </Collapsible>
      </div>
    );
  };

  // ---- Edit mode stage card ----
  const renderEditStageCard = (stage: PipelineStage, index: number) => {
    const Icon = stageIcons[stage.type];
    const summaryItems = getStageSummaryItems(stage, project, hosts);
    const isDisabled = stage.enabled === false;

    return (
      <div className={`flex items-start gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white group ${isDisabled ? 'opacity-40' : ''}`}>
        <div className="shrink-0 mt-2">
          <Switch
            checked={stage.enabled !== false}
            onCheckedChange={(checked) => handleToggleEnabled(stage.id, checked)}
          />
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-medium text-slate-500 shrink-0 mt-0.5">
          {index + 1}
        </div>
        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
          <Icon className="w-4 h-4 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`font-medium text-slate-800 truncate ${isDisabled ? 'line-through' : ''}`}>{stage.name}</span>
            <Badge variant="outline" className="text-xs shrink-0">{stageTypeLabels[stage.type]}</Badge>
            {isDisabled && <Badge variant="outline" className="text-xs bg-slate-100 text-slate-500"><EyeOff className="w-3 h-3 mr-1" />已禁用</Badge>}
          </div>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
            {stage.repositoryIds && stage.repositoryIds.length > 0 && (
              <span className="flex items-center gap-1">
                <GitBranch className="w-3 h-3" />
                {stage.repositoryIds.map((rid) => project.repositories.find((r) => r.id === rid)?.name || rid).join(', ')}
              </span>
            )}
            {stage.targetHosts && stage.targetHosts.length > 0 && (
              <span className="flex items-center gap-1">
                <Server className="w-3 h-3" />
                {stage.targetHosts.join(', ')}
              </span>
            )}
            {stage.requiredEnv && (
              <span className="flex items-center gap-1">
                <Database className="w-3 h-3" />
                {stage.requiredEnv}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {summaryItems.length > 0 ? (
              summaryItems.map((item, i) => (
                <Badge key={i} variant="outline" className="text-xs font-normal bg-slate-50 text-slate-600 border-slate-200">
                  {item}
                </Badge>
              ))
            ) : (
              <button
                className="text-xs text-slate-400 hover:text-blue-600 cursor-pointer flex items-center gap-1"
                onClick={() => openConfigDialog(stage)}
              >
                <Info className="w-3 h-3" />
                未配置 - 点击设置
              </button>
            )}
            {renderFailureStrategyIcon(stage)}
            {renderPreplanBadges(stage)}
          </div>
          {renderDependsOnLabel(stage)}
        </div>
        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" disabled={index === 0} onClick={() => handleMoveUp(index)}>
            <ChevronUp className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" disabled={index === stages.length - 1} onClick={() => handleMoveDown(index)}>
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleCloneStage(stage.id)}>
                <Copy className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>克隆阶段</TooltipContent>
          </Tooltip>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openConfigDialog(stage)}>
            <Settings className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleRemoveStage(stage.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  };

  // ---- Run mode stage card ----
  const renderRunStageCard = (stage: PipelineStage) => {
    const Icon = stageIcons[stage.type];
    const status = stageStatusConfig[stage.status];
    const isExpanded = expandedStage === stage.id;
    const isDisabled = stage.enabled === false;

    if (isDisabled) {
      return (
        <div className="flex items-center gap-4 p-4 rounded-lg border border-slate-200 bg-slate-50 opacity-50">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 border border-slate-200">
            <EyeOff className="w-5 h-5 text-slate-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-500 line-through">{stage.name}</span>
              <Badge variant="outline" className="text-xs bg-slate-100 text-slate-400">已禁用</Badge>
            </div>
          </div>
        </div>
      );
    }

    return (
      <>
        <div
          className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${
            stage.status === 'running' ? 'border-blue-300 bg-blue-50' :
            stage.status === 'failed' ? 'border-red-300 bg-red-50/30' :
            'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
          }`}
          onClick={() => toggleStage(stage.id)}
        >
          {selectiveMode && (
            <Checkbox
              checked={selectedStageIds.has(stage.id)}
              onCheckedChange={() => toggleSelectiveStage(stage.id)}
              onClick={(e) => e.stopPropagation()}
            />
          )}

          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${status.bg} ${status.border}`}>
            {stage.status === 'running' ? (
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            ) : stage.status === 'success' ? (
              <CheckCircle2 className={`w-5 h-5 ${status.icon}`} />
            ) : stage.status === 'failed' ? (
              <XCircle className={`w-5 h-5 ${status.icon}`} />
            ) : stage.status === 'skipped' ? (
              <SkipForward className={`w-5 h-5 ${status.icon}`} />
            ) : (
              <Clock className={`w-5 h-5 ${status.icon}`} />
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-800">{stage.name}</span>
              {stage.repositoryIds && stage.repositoryIds.length > 0 && (
                <Badge variant="outline" className="text-xs"><GitBranch className="w-3 h-3 mr-1" />{stage.repositoryIds.length}个仓库</Badge>
              )}
              {stage.targetHosts && (
                <Badge variant="outline" className="text-xs"><Server className="w-3 h-3 mr-1" />{stage.targetHosts.join(', ')}</Badge>
              )}
              {stage.retryAttempt && stage.retryAttempt > 0 && (
                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600">重试第{stage.retryAttempt}次</Badge>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
              <span className="flex items-center gap-1"><Icon className="w-3 h-3" />{stageTypeLabels[stage.type]}</span>
              {stage.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{stage.duration}</span>}
            </div>
            {renderTimeoutProgress(stage)}
          </div>

          <div className="flex items-center gap-2">
            {stage.status === 'pending' && selectedEnv === 'prod' && stage.type === 'approval' && (
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={(e) => { e.stopPropagation(); }}><CheckCircle2 className="w-4 h-4 mr-1" />审批通过</Button>
            )}
            <Badge variant="outline" className={
              stage.status === 'success' ? 'bg-green-50 text-green-700 border-green-200' :
              stage.status === 'running' ? 'bg-blue-50 text-blue-700 border-blue-200' :
              stage.status === 'failed' ? 'bg-red-50 text-red-700 border-red-200' :
              stage.status === 'skipped' ? 'bg-slate-50 text-slate-500 border-slate-200' :
              'bg-slate-50 text-slate-600'
            }>
              {stage.status === 'success' ? '成功' : stage.status === 'running' ? '运行中' : stage.status === 'failed' ? '失败' : stage.status === 'skipped' ? '已跳过' : '等待中'}
            </Badge>
            {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
          </div>
        </div>

        {stage.status === 'failed' && renderInterventionPanel(stage)}

        {isExpanded && stage.status !== 'pending' && stage.status !== 'failed' && (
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
                <>{`Skipped`}</>
              )}
            </pre>
          </div>
        )}
      </>
    );
  };

  const getGroupBorderColor = (groupStages: PipelineStage[]): string => {
    const statuses = groupStages.map((s) => s.status);
    if (statuses.some((s) => s === 'failed')) return 'border-red-300 bg-red-50/20';
    if (statuses.every((s) => s === 'success')) return 'border-green-300 bg-green-50/20';
    if (statuses.some((s) => s === 'running')) return 'border-blue-300 bg-blue-50/20';
    return 'border-slate-300 bg-slate-50/20';
  };

  return (
    <div className="space-y-6">
      {/* Header with mode toggle */}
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
              {selectedEnv === 'prod' ? '生产环境' : selectedEnv === 'staging' ? '预发布环境' : '测试环境'}
            </Badge>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <div className="flex border border-slate-200 rounded-lg overflow-hidden">
            <Button
              variant={mode === 'edit' ? 'default' : 'ghost'}
              size="sm"
              className={mode === 'edit' ? 'bg-blue-600 hover:bg-blue-700 rounded-none' : 'rounded-none'}
              onClick={() => setMode('edit')}
            >
              <Pencil className="w-4 h-4 mr-1" />编辑模式
            </Button>
            <Button
              variant={mode === 'run' ? 'default' : 'ghost'}
              size="sm"
              className={mode === 'run' ? 'bg-blue-600 hover:bg-blue-700 rounded-none' : 'rounded-none'}
              onClick={() => setMode('run')}
            >
              <Play className="w-4 h-4 mr-1" />运行模式
            </Button>
          </div>

          {mode === 'edit' && (
            <>
              <Button variant="outline" size="sm" onClick={() => setQuickDeployDialogOpen(true)}>
                <Zap className="w-4 h-4 mr-1" />快速部署
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <MoreVertical className="w-4 h-4 mr-1" />更多操作
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setTemplateDialogOpen(true)}>
                    <LayoutTemplate className="w-4 h-4 mr-2" />从模板创建
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { pipelineApi.clonePipeline(PIPELINE_ID); }}>
                    <Copy className="w-4 h-4 mr-2" />克隆流水线
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setImportDialogOpen(true)}>
                    <FileUp className="w-4 h-4 mr-2" />导入 JSON
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExport}>
                    <FileDown className="w-4 h-4 mr-2" />导出 JSON
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handlePreflight}>
                    <Shield className="w-4 h-4 mr-2" />预检查
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}

          {mode === 'run' && (
            <>
              <Button variant="outline" size="sm"><RotateCcw className="w-4 h-4 mr-1" />重置</Button>
              <Button
                variant={selectiveMode ? 'default' : 'outline'}
                size="sm"
                className={selectiveMode ? 'bg-purple-600 hover:bg-purple-700' : ''}
                onClick={() => {
                  setSelectiveMode(!selectiveMode);
                  setSelectedStageIds(new Set());
                }}
              >
                <CheckSquare className="w-4 h-4 mr-1" />选择执行
              </Button>
              <Button variant="outline" size="sm" onClick={handlePreflight}>
                <Search className="w-4 h-4 mr-1" />预检查
              </Button>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700"><Play className="w-4 h-4 mr-1" />开始部署</Button>
            </>
          )}
        </div>
      </div>

      {/* ========== EDIT MODE ========== */}
      {mode === 'edit' && (
        <>
          <Card className="border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">添加阶段</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-2">
                {templates.map((tpl) => {
                  const Icon = stageIcons[tpl.type];
                  return (
                    <Tooltip key={tpl.type}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                          onClick={() => handleAddStage(tpl)}
                        >
                          <Plus className="w-3 h-3" />
                          <Icon className="w-4 h-4" />
                          {tpl.label}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>{tpl.description}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400 mt-3">当前共 {stages.length} 个阶段</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg">部署编排</CardTitle></CardHeader>
            <CardContent>
              {stages.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">点击上方阶段类型添加第一个步骤</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {stageGroups.map((group, groupIdx) => {
                    const isLastGroup = groupIdx === stageGroups.length - 1;
                    if (group.parallelGroup) {
                      return (
                        <div key={`group-${groupIdx}`}>
                          <div className="border-2 border-dashed border-purple-200 bg-purple-50/30 rounded-lg p-3 my-1">
                            <div className="text-xs text-purple-600 font-medium mb-2 flex items-center gap-1">
                              <span className="inline-block w-2 h-2 rounded-full bg-purple-400" />
                              并行组: {group.parallelGroup}
                            </div>
                            <div className="space-y-2">
                              {group.stages.map((stage) => {
                                const globalIndex = stages.findIndex((s) => s.id === stage.id);
                                return <div key={stage.id}>{renderEditStageCard(stage, globalIndex)}</div>;
                              })}
                            </div>
                          </div>
                          {!isLastGroup && <div className="ml-7 my-0 flex items-center"><div className="w-0.5 h-4 bg-slate-200" /></div>}
                        </div>
                      );
                    }
                    const stage = group.stages[0];
                    const globalIndex = stages.findIndex((s) => s.id === stage.id);
                    return (
                      <div key={stage.id}>
                        {renderEditStageCard(stage, globalIndex)}
                        {!isLastGroup && <div className="ml-7 my-0 flex items-center"><div className="w-0.5 h-4 bg-slate-200" /></div>}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* ========== RUN MODE ========== */}
      {mode === 'run' && (
        <>
          <Card className="border-slate-200">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-medium text-slate-800">部署进度</h3>
                  <p className="text-sm text-slate-500">{completedStages}/{stages.length} 个阶段已完成</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-slate-800">{Math.round(progress)}%</span>
                </div>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </CardContent>
          </Card>

          {selectiveMode && (
            <div className="sticky top-0 z-10 bg-purple-600 text-white rounded-lg p-3 flex items-center justify-between shadow-lg">
              <span className="text-sm font-medium">已选 {selectedStageIds.size} 个阶段</span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => { setSelectiveMode(false); setSelectedStageIds(new Set()); }}>取消</Button>
                <Button size="sm" className="bg-white text-purple-700 hover:bg-purple-50" disabled={selectedStageIds.size === 0} onClick={handleSelectiveExecute}>
                  <Play className="w-3 h-3 mr-1" />执行所选
                </Button>
              </div>
            </div>
          )}

          <Card className="border-slate-200">
            <CardHeader><CardTitle className="text-lg">部署编排</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {stageGroups.map((group, groupIdx) => {
                  const isLastGroup = groupIdx === stageGroups.length - 1;
                  if (group.parallelGroup) {
                    const borderColor = getGroupBorderColor(group.stages);
                    return (
                      <div key={`group-${groupIdx}`}>
                        <div className={`border-2 border-dashed rounded-lg p-3 my-1 ${borderColor}`}>
                          <div className="text-xs text-purple-600 font-medium mb-2 flex items-center gap-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-purple-400" />
                            并行组: {group.parallelGroup}
                          </div>
                          <div className="space-y-2">
                            {group.stages.map((stage) => (
                              <div key={stage.id}>{renderRunStageCard(stage)}</div>
                            ))}
                          </div>
                        </div>
                        {!isLastGroup && <div className="ml-9 my-1 flex items-center"><div className="w-0.5 h-4 bg-slate-200" /></div>}
                      </div>
                    );
                  }
                  const stage = group.stages[0];
                  return (
                    <div key={stage.id}>
                      {renderRunStageCard(stage)}
                      {!isLastGroup && <div className="ml-9 my-1 flex items-center"><div className={`w-0.5 h-4 ${stage.status === 'success' ? 'bg-green-400' : 'bg-slate-200'}`} /></div>}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <Collapsible open={rollbackHistoryOpen} onOpenChange={setRollbackHistoryOpen}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-slate-50" onClick={handleLoadRollbackHistory}>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <History className="w-4 h-4" />
                    回滚历史
                    <ChevronRight className={`w-4 h-4 transition-transform ${rollbackHistoryOpen ? 'rotate-90' : ''}`} />
                  </CardTitle>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent>
                  {rollbackHistory.length === 0 ? (
                    <p className="text-sm text-slate-400">暂无回滚记录</p>
                  ) : (
                    <div className="space-y-3">
                      {rollbackHistory.map((rb) => (
                        <div key={rb.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-200">
                          <Undo2 className={`w-4 h-4 ${rb.status === 'success' ? 'text-green-600' : 'text-red-600'}`} />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">{rb.stageName}</span>
                              <Badge variant="outline" className={`text-xs ${rb.status === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                {rb.status === 'success' ? '成功' : '失败'}
                              </Badge>
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              回退版本: {rb.previousVersion} · {new Date(rb.rolledBackAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>

          {selectedEnv === 'prod' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">生产环境部署流程</p>
                <ol className="space-y-1 text-yellow-700 text-xs list-decimal list-inside">
                  <li>首先在测试环境验证所有功能</li>
                  <li>通过自动化测试</li>
                  <li>提交生产环境部署审批</li>
                  <li>审批通过后自动迁移到生产环境</li>
                </ol>
              </div>
            </div>
          )}
        </>
      )}

      {/* ========== STAGE CONFIG DIALOG ========== */}
      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              配置阶段
            </DialogTitle>
            <DialogDescription>
              {editingStage && `配置「${stageTypeLabels[editingStage.type]}」阶段的详细参数`}
            </DialogDescription>
          </DialogHeader>
          {editingStage && (
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="basic" className="flex-1">基本配置</TabsTrigger>
                <TabsTrigger value="advanced" className="flex-1">高级配置</TabsTrigger>
                <TabsTrigger value="dependency" className="flex-1">依赖关系</TabsTrigger>
              </TabsList>

              {/* ===== Tab 1: Basic Config ===== */}
              <TabsContent value="basic" className="space-y-4 mt-4">
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">阶段名称</Label>
                  <Input value={editForm.name || ''} onChange={(e) => updateEditForm({ name: e.target.value })} />
                </div>
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">阶段描述</Label>
                  <Textarea rows={2} placeholder="描述此阶段的用途..." value={editForm.description || ''} onChange={(e) => updateEditForm({ description: e.target.value })} />
                </div>

                {/* ---- Build type: repository multi-select + build host ---- */}
                {editingStage.type === 'build' && (
                  <>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">关联仓库（多选）</Label>
                      <div className="space-y-2 max-h-48 overflow-auto border border-slate-200 rounded-lg p-3">
                        {project.repositories.map((repo) => (
                          <label key={repo.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                            <Checkbox
                              checked={(editForm.repositoryIds || []).includes(repo.id)}
                              onCheckedChange={() => toggleRepositoryId(repo.id)}
                            />
                            <GitBranch className="w-4 h-4 text-slate-400" />
                            <span className="text-sm font-medium text-slate-700">{repo.name}</span>
                            <Badge variant="outline" className="text-xs">{repo.type}</Badge>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">构建主机（可选）</Label>
                      <Select value={editForm.buildHost || '_default'} onValueChange={(v) => updateEditForm({ buildHost: v === '_default' ? '' : v })}>
                        <SelectTrigger><SelectValue placeholder="默认（自动选择）" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="_default">默认（自动选择）</SelectItem>
                          {hosts.filter((h) => h.status === 'online').map((host) => (
                            <SelectItem key={host.id} value={host.id}>
                              <span className="flex items-center gap-2">
                                <Server className="w-3 h-3" />{host.name}
                                <span className="text-xs text-slate-500">{host.ip}</span>
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-slate-400 mt-1">具体的构建命令、Dockerfile等参数从各仓库的buildConfig中读取</p>
                    </div>
                  </>
                )}

                {/* ---- Deploy type: repository multi-select + target hosts + rollback ---- */}
                {editingStage.type === 'deploy' && (
                  <>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">部署仓库（多选）</Label>
                      <div className="space-y-2 max-h-48 overflow-auto border border-slate-200 rounded-lg p-3">
                        {project.repositories.map((repo) => (
                          <label key={repo.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                            <Checkbox
                              checked={(editForm.repositoryIds || []).includes(repo.id)}
                              onCheckedChange={() => toggleRepositoryId(repo.id)}
                            />
                            <GitBranch className="w-4 h-4 text-slate-400" />
                            <span className="text-sm font-medium text-slate-700">{repo.name}</span>
                            <Badge variant="outline" className="text-xs">{repo.type}</Badge>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">目标主机</Label>
                      <div className="space-y-2 max-h-48 overflow-auto border border-slate-200 rounded-lg p-3">
                        {hosts.filter((h) => h.status === 'online').map((host) => (
                          <label key={host.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                            <Checkbox
                              checked={(editForm.targetHosts || []).includes(host.name)}
                              onCheckedChange={() => toggleTargetHost(host.name)}
                            />
                            <Server className="w-4 h-4 text-slate-400" />
                            <div className="flex-1">
                              <span className="text-sm font-medium text-slate-700">{host.name}</span>
                              <span className="text-xs text-slate-500 ml-2">{host.ip}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">{host.osType}</Badge>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                      <div>
                        <Label className="text-sm font-medium">失败自动回滚</Label>
                        <p className="text-xs text-slate-500">部署失败时自动回滚到上一个版本</p>
                      </div>
                      <Switch
                        checked={editForm.rollbackOnFail ?? false}
                        onCheckedChange={(checked) => updateEditForm({ rollbackOnFail: checked })}
                      />
                    </div>
                    <p className="text-xs text-slate-400">部署策略、健康检查等参数从各仓库的deployConfig中读取</p>
                  </>
                )}

                {/* ---- Test type: suite selection + playwright config ---- */}
                {editingStage.type === 'test' && (
                  <>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">Apifox测试套件（多选）</Label>
                      <div className="space-y-2 border border-slate-200 rounded-lg p-3">
                        <p className="text-xs text-slate-400 mb-2">输入套件ID（逗号分隔），从Apifox同步的套件将在测试中心管理</p>
                        <Input
                          placeholder="例如: suite-1, suite-2"
                          value={(editForm.testSuiteIds || []).join(', ')}
                          onChange={(e) => updateEditForm({ testSuiteIds: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">Playwright配置（可选）</Label>
                      <Input
                        placeholder="留空则不运行Playwright测试"
                        value={editForm.playwrightConfigId || ''}
                        onChange={(e) => updateEditForm({ playwrightConfigId: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {/* ---- Approval type fields ---- */}
                {editingStage.type === 'approval' && (
                  <>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">审批人（逗号分隔）</Label>
                      <Input
                        placeholder="例如: 张三, 李四, 王五"
                        value={(editForm.approvers || []).join(', ')}
                        onChange={(e) => updateEditForm({ approvers: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">审批超时（小时）</Label>
                      <Input
                        type="number" placeholder="24"
                        value={editForm.approvalTimeout ?? ''}
                        onChange={(e) => updateEditForm({ approvalTimeout: e.target.value ? Number(e.target.value) : undefined })}
                      />
                    </div>
                  </>
                )}

                {/* ---- Env check type fields ---- */}
                {editingStage.type === 'env_check' && (
                  <>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">检查环境</Label>
                      <Select value={editForm.requiredEnv || ''} onValueChange={(v) => updateEditForm({ requiredEnv: v })}>
                        <SelectTrigger><SelectValue placeholder="选择环境" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="test">测试环境</SelectItem>
                          <SelectItem value="staging">预发布环境</SelectItem>
                          <SelectItem value="prod">生产环境</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">检查项（逗号分隔）</Label>
                      <Input
                        placeholder="例如: Docker 服务, MySQL 连通, Redis 连通"
                        value={(editForm.checkItems || []).join(', ')}
                        onChange={(e) => updateEditForm({ checkItems: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">检查主机</Label>
                      <div className="space-y-2 max-h-48 overflow-auto border border-slate-200 rounded-lg p-3">
                        {hosts.filter((h) => h.status === 'online').map((host) => (
                          <label key={host.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                            <Checkbox checked={(editForm.targetHosts || []).includes(host.name)} onCheckedChange={() => toggleTargetHost(host.name)} />
                            <Server className="w-4 h-4 text-slate-400" />
                            <div className="flex-1">
                              <span className="text-sm font-medium text-slate-700">{host.name}</span>
                              <span className="text-xs text-slate-500 ml-2">{host.ip}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* ---- Nginx config type fields ---- */}
                {editingStage.type === 'nginx_config' && (
                  <>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">Nginx主机</Label>
                      <Select value={editForm.nginxHostId || ''} onValueChange={(v) => updateEditForm({ nginxHostId: v })}>
                        <SelectTrigger><SelectValue placeholder="选择Nginx主机" /></SelectTrigger>
                        <SelectContent>
                          {hosts.filter((h) => h.toolConfig?.nginx?.installed).map((host) => (
                            <SelectItem key={host.id} value={host.id}>{host.name} ({host.ip})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">操作类型</Label>
                      <Select value={editForm.nginxAction || 'full_push'} onValueChange={(v) => updateEditForm({ nginxAction: v as 'full_push' | 'reload_only' })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full_push">完整推送（首次部署/配置变更）</SelectItem>
                          <SelectItem value="reload_only">仅重载（配置无变化时）</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">关联Nginx配置ID</Label>
                      <Input placeholder="可选，留空使用默认配置" value={editForm.nginxConfigId || ''} onChange={(e) => updateEditForm({ nginxConfigId: e.target.value })} />
                    </div>
                  </>
                )}

                {/* ---- Prod migration type fields ---- */}
                {editingStage.type === 'prod_migration' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium mb-1.5 block">源环境</Label>
                        <Select value={editForm.sourceEnvironment || 'test'} onValueChange={(v) => updateEditForm({ sourceEnvironment: v as 'test' | 'staging' })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="test">测试环境</SelectItem>
                            <SelectItem value="staging">预发布环境</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-sm font-medium mb-1.5 block">目标环境</Label>
                        <Select value={editForm.targetEnvironment || 'prod'} onValueChange={(v) => updateEditForm({ targetEnvironment: v as 'staging' | 'prod' })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="staging">预发布环境</SelectItem>
                            <SelectItem value="prod">生产环境</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">迁移策略</Label>
                      <Select value={editForm.migrationStrategy || 'image_promote'} onValueChange={(v) => updateEditForm({ migrationStrategy: v as 'image_promote' | 'rebuild' })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="image_promote">镜像提升（推荐）</SelectItem>
                          <SelectItem value="rebuild">重新构建</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                      <div>
                        <Label className="text-sm font-medium">迁移前备份</Label>
                        <p className="text-xs text-slate-500">迁移前自动备份当前生产环境</p>
                      </div>
                      <Switch checked={editForm.requireBackup ?? false} onCheckedChange={(checked) => updateEditForm({ requireBackup: checked })} />
                    </div>
                    {editForm.requireBackup && (
                      <div>
                        <Label className="text-sm font-medium mb-1.5 block">备份命令</Label>
                        <Input placeholder="例如: backup-current.sh" value={editForm.backupCommand || ''} onChange={(e) => updateEditForm({ backupCommand: e.target.value })} />
                      </div>
                    )}
                    <div>
                      <Label className="text-sm font-medium mb-1.5 block">目标主机</Label>
                      <div className="space-y-2 max-h-48 overflow-auto border border-slate-200 rounded-lg p-3">
                        {hosts.filter((h) => h.status === 'online').map((host) => (
                          <label key={host.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                            <Checkbox checked={(editForm.targetHosts || []).includes(host.name)} onCheckedChange={() => toggleTargetHost(host.name)} />
                            <Server className="w-4 h-4 text-slate-400" />
                            <div className="flex-1">
                              <span className="text-sm font-medium text-slate-700">{host.name}</span>
                              <span className="text-xs text-slate-500 ml-2">{host.ip}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </TabsContent>

              {/* ===== Tab 2: Advanced Config ===== */}
              <TabsContent value="advanced" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium mb-1.5 block">超时时间（秒）</Label>
                    <Input type="number" placeholder="300" value={editForm.timeout ?? ''} onChange={(e) => updateEditForm({ timeout: e.target.value ? Number(e.target.value) : undefined })} />
                  </div>
                  <div>
                    <Label className="text-sm font-medium mb-1.5 block">失败策略</Label>
                    <Select value={editForm.failureStrategy || ''} onValueChange={(v) => updateEditForm({ failureStrategy: v as PipelineStage['failureStrategy'] })}>
                      <SelectTrigger><SelectValue placeholder="选择策略" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="abort">中止流水线</SelectItem>
                        <SelectItem value="continue">继续执行</SelectItem>
                        <SelectItem value="retry">重试</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {editForm.failureStrategy === 'retry' && (
                  <div>
                    <Label className="text-sm font-medium mb-1.5 block">重试次数</Label>
                    <Input type="number" placeholder="3" value={editForm.retryCount ?? ''} onChange={(e) => updateEditForm({ retryCount: e.target.value ? Number(e.target.value) : undefined })} />
                  </div>
                )}
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">执行条件</Label>
                  <Input placeholder="例如: env === 'prod'" value={editForm.condition || ''} onChange={(e) => updateEditForm({ condition: e.target.value })} />
                </div>
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">失败通知人（逗号分隔）</Label>
                  <Input
                    placeholder="例如: 张三, 李四"
                    value={(editForm.notifyOnFailure || []).join(', ')}
                    onChange={(e) => updateEditForm({ notifyOnFailure: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">通知渠道</Label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox checked={(editForm.notifyChannels || []).includes('email')} onCheckedChange={() => toggleNotifyChannel('email')} />
                      <span className="text-sm">邮件</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox checked={(editForm.notifyChannels || []).includes('webhook')} onCheckedChange={() => toggleNotifyChannel('webhook')} />
                      <span className="text-sm">Webhook</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox checked={(editForm.notifyChannels || []).includes('dingtalk')} onCheckedChange={() => toggleNotifyChannel('dingtalk')} />
                      <span className="text-sm">钉钉</span>
                    </label>
                  </div>
                </div>
              </TabsContent>

              {/* ===== Tab 3: Dependency Config ===== */}
              <TabsContent value="dependency" className="space-y-4 mt-4">
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">并行组名</Label>
                  <Input placeholder="相同组名的相邻阶段将并行执行" value={editForm.parallelGroup || ''} onChange={(e) => updateEditForm({ parallelGroup: e.target.value })} />
                  <p className="text-xs text-slate-400 mt-1">设置相同的并行组名，相邻的阶段将并行执行</p>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">依赖阶段</Label>
                  <p className="text-xs text-slate-400 mb-2">选择此阶段依赖的前置阶段，所有依赖完成后才会执行</p>
                  <div className="space-y-2 max-h-48 overflow-auto border border-slate-200 rounded-lg p-3">
                    {stages.filter((s) => s.id !== editingStage.id).map((s) => (
                      <label key={s.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                        <Checkbox checked={(editForm.dependsOn || []).includes(s.id)} onCheckedChange={() => toggleDependsOn(s.id)} />
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-700">{s.name}</span>
                          <Badge variant="outline" className="text-xs">{stageTypeLabels[s.type]}</Badge>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSaveConfig}>
              <CheckCircle2 className="w-4 h-4 mr-1" />保存配置
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========== TEMPLATE DIALOG ========== */}
      <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><LayoutTemplate className="w-5 h-5" />从模板创建</DialogTitle>
            <DialogDescription>选择一个预设模板，将替换当前所有阶段</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3">
            {pipelineTemplates.map((tpl) => (
              <div key={tpl.id} className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 cursor-pointer transition-all" onClick={() => setTemplateConfirmId(tpl.id)}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-slate-800">{tpl.name}</h4>
                    <p className="text-sm text-slate-500 mt-1">{tpl.description}</p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <Badge variant="outline" className="text-xs">{tpl.category}</Badge>
                    <p className="text-xs text-slate-400 mt-1">{tpl.stages.length} 个阶段</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!templateConfirmId} onOpenChange={(open) => { if (!open) setTemplateConfirmId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认应用模板</AlertDialogTitle>
            <AlertDialogDescription>应用模板将替换当前所有阶段配置，此操作不可撤销。确定要继续吗？</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction className="bg-blue-600 hover:bg-blue-700" onClick={() => templateConfirmId && handleApplyTemplate(templateConfirmId)}>确认应用</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ========== IMPORT DIALOG ========== */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><FileUp className="w-5 h-5" />导入 JSON</DialogTitle>
            <DialogDescription>粘贴或上传 JSON 配置文件以导入流水线</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-sm font-medium mb-1.5 block">上传文件</Label><Input type="file" accept=".json" onChange={handleFileImport} /></div>
            <div><Label className="text-sm font-medium mb-1.5 block">或粘贴 JSON</Label><Textarea rows={10} placeholder='{"version": "1.0", "stages": [...]}' value={importText} onChange={(e) => setImportText(e.target.value)} className="font-mono text-xs" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportDialogOpen(false)}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" disabled={!importText} onClick={handleImport}><FileUp className="w-4 h-4 mr-1" />导入</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========== QUICK DEPLOY DIALOG ========== */}
      <Dialog open={quickDeployDialogOpen} onOpenChange={setQuickDeployDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Zap className="w-5 h-5" />快速部署</DialogTitle>
            <DialogDescription>选择仓库和目标主机，自动生成构建+部署两阶段</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-1.5 block">选择仓库</Label>
              <Select value={quickDeployForm.repositoryId} onValueChange={(v) => setQuickDeployForm((prev) => ({ ...prev, repositoryId: v }))}>
                <SelectTrigger><SelectValue placeholder="选择仓库" /></SelectTrigger>
                <SelectContent>
                  {project.repositories.map((repo) => (
                    <SelectItem key={repo.id} value={repo.id}>
                      <span className="flex items-center gap-2"><GitBranch className="w-3 h-3" />{repo.name}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-1.5 block">构建分支</Label>
              <Input placeholder="main" value={quickDeployForm.branch} onChange={(e) => setQuickDeployForm((prev) => ({ ...prev, branch: e.target.value }))} />
            </div>
            <div>
              <Label className="text-sm font-medium mb-1.5 block">目标主机</Label>
              <div className="space-y-2 max-h-48 overflow-auto border border-slate-200 rounded-lg p-3">
                {hosts.filter((h) => h.status === 'online').map((host) => (
                  <label key={host.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                    <Checkbox checked={quickDeployForm.targetHosts.includes(host.name)} onCheckedChange={() => toggleQuickDeployHost(host.name)} />
                    <Server className="w-4 h-4 text-slate-400" />
                    <div className="flex-1">
                      <span className="text-sm font-medium text-slate-700">{host.name}</span>
                      <span className="text-xs text-slate-500 ml-2">{host.ip}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuickDeployDialogOpen(false)}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" disabled={!quickDeployForm.repositoryId || quickDeployForm.targetHosts.length === 0} onClick={handleQuickDeploy}>
              <Zap className="w-4 h-4 mr-1" />快速部署
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========== PREFLIGHT DIALOG ========== */}
      <Dialog open={preflightDialogOpen} onOpenChange={setPreflightDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Shield className="w-5 h-5" />预检查结果</DialogTitle>
            <DialogDescription>
              {preflightResult?.valid ? '所有检查通过，可以安全执行' : `发现 ${preflightResult?.errors.length || 0} 个错误，${preflightResult?.warnings.length || 0} 个警告`}
            </DialogDescription>
          </DialogHeader>
          {preflightResult && (
            <div className="space-y-4 max-h-[60vh] overflow-auto">
              {preflightResult.errors.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-red-700 mb-2 flex items-center gap-1"><XCircle className="w-4 h-4" />错误 ({preflightResult.errors.length})</h4>
                  <div className="space-y-2">
                    {preflightResult.errors.map((err, i) => (
                      <div key={i} className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm">
                        <span className="font-medium text-red-800">{err.stageName}</span>
                        <span className="text-red-600 ml-2">· {err.field}</span>
                        <p className="text-red-700 mt-1">{err.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {preflightResult.warnings.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-yellow-700 mb-2 flex items-center gap-1"><AlertCircle className="w-4 h-4" />警告 ({preflightResult.warnings.length})</h4>
                  <div className="space-y-2">
                    {preflightResult.warnings.map((warn, i) => (
                      <div key={i} className="p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-sm">
                        <span className="font-medium text-yellow-800">{warn.stageName}</span>
                        <p className="text-yellow-700 mt-1">{warn.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {preflightResult.valid && preflightResult.warnings.length === 0 && (
                <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-center">
                  <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-green-700 font-medium">所有检查通过</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreflightDialogOpen(false)}>关闭</Button>
            {!preflightResult?.valid && (
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => { setPreflightDialogOpen(false); setMode('edit'); }}>
                <Pencil className="w-4 h-4 mr-1" />去修复
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

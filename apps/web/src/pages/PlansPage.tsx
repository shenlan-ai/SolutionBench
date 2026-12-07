import { validateMetricBindings } from "../planEditing";
import { ResourceEditorWorkspace } from "../components/resource-editor-workspace";
import { EditorForm, EditorSection, EditorStepActions, EditorFinalAction } from "../components/editor-section";
import { HelpTooltip } from "../components/help-tooltip";
import {
  Badge,
  Input,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle
} from "../components/shenlan-controls";
import { validateEditorFields } from "../configurationEditing";
import { ConfigurationEditor } from "../components/configuration-editor";
import { PlanMetricFields } from "../components/metric-calculation-editor";
import { PlanExecutionFields } from "../components/plan-execution-fields";
import { DecisionEvidence } from "../DecisionEvidence";
import { useResourceDetail } from "../useResourceDetail";
import { ResourceDetailState } from "../components/resource-detail-state";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Download,
  FlaskConical,
  ListChecks,
  Play,
  Plus
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { api } from "../api";
import { DeleteResourceAction } from "../components/resource-deletion";
import { PlanEditor } from "../components/resource-editors";
import { useResourceEditing } from "../useResourceEditing";
import { LibrarySelect } from "../components/library-controls";
import { ResourceTable } from "../components/resource-table";
import { t, useI18n } from "../i18n";
import { metricLabel, taskName } from "../labels";
import type {
  BenchmarkPlan,
  EvaluationBinding,
  EvaluationMetricBinding,
  EvaluationTemplate,
  PlanMatrixItem,
  Solution
} from "../types";
import {
  Button,
  EmptyState,
  Field,
  formatDate,
  formatError,
  InlineError,
  LoadingState,
  StatusBadge
} from "../ui";
import {
  HeaderCount,
  PageHeader,
  ParameterFields,
  SelectionActionBar,
  SelectionCard,
  WorkbenchSection,
  missingRequiredParameters
} from "../workbench";
import { useWorkspaceData } from "../WorkspaceContext";

export function PlansPage({ selectedId }: { selectedId?: string } = {}) {
  useI18n();
  const navigate = useNavigate();
  const {
    plans,
    plansLoading,
    tasks,
    tasksLoading,
    datasets,
    datasetsLoading,
    solutions,
    solutionsLoading,
    invalidatePlanning
  } = useWorkspaceData();
  const [builderOpen, setBuilderOpen] = useState(false);
  const editor = useResourceEditing(selectedId);
  const [selectedPlan, setSelectedPlan] = useState<BenchmarkPlan>();
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const selectedPlans = plans.filter((plan) => selectedKeys.has(plan.id));
  const planningLoading =
    plansLoading || tasksLoading || datasetsLoading || solutionsLoading;
  const routedPlan = useResourceDetail("plan", selectedId, plans, api.plan);
  const activePlan = selectedPlan?.id === selectedId ? selectedPlan : routedPlan.data;
  const closePlan = () => {
    if (editor.saving) return;
    setSelectedPlan(undefined);
    if (selectedId) void navigate({ to: "/plans" });
  };
  const openPlan = (plan: BenchmarkPlan) => {
    void navigate({ to: "/plans/$planId", params: { planId: plan.id } });
  };

  return (
    <div className="page-stack">
      <PageHeader
        title={t("BenchmarkPlan")}
        description={t(
          "查看固定配置、执行状态与评测结果。"
        )}
        meta={
          <HeaderCount loading={planningLoading}>
            {t("{count} 个不可变 Plan", { count: plans.length })}
          </HeaderCount>
        }
        actions={
          <Button
            variant="primary"
            disabled={planningLoading}
            onClick={() => setBuilderOpen(true)}
          >
            <Plus size={15} />
            {t("新建 Plan")}
          </Button>
        }
      />

      <WorkbenchSection title={t("实验计划")}>
        {planningLoading ? (
          <LoadingState text={t("正在加载 Plan")} />
        ) : plans.length === 0 ? (
          <div className="feature-empty">
            <span className="feature-empty-icon">
              <ListChecks size={22} />
            </span>
            <div>
              <div className="help-heading"><strong>{t("还没有 BenchmarkPlan")}</strong><HelpTooltip label={t("新建 Plan")}>{t("组合 Task、数据、Solutions 和评测方法，创建第一条实验计划。")}</HelpTooltip></div>
            </div>
            <Button variant="primary" onClick={() => setBuilderOpen(true)}>
              {t("新建 Plan")}
            </Button>
          </div>
        ) : (
          <>
            <SelectionActionBar visible={selectedPlans.length > 0}>
                <span>{t("已选择 {count} 项", { count: selectedPlans.length })}</span>
                <div className="selection-bar-actions">
                  <Button
                    variant="quiet"
                    onClick={() => downloadPlans(selectedPlans)}
                  >
                    <Download size={14} />
                    {t("导出选中")}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedKeys(new Set())}
                  >
                    {t("清除选择")}
                  </Button>
                </div>
            </SelectionActionBar>
            <div className="resource-table-shell">
              <ResourceTable
                items={plans}
                rowKey={(plan) => plan.id}
                onOpen={openPlan}
                selectedKeys={selectedKeys}
                onSelectedKeysChange={setSelectedKeys}
                selectAllLabel={t("选择全部 Plan")}
                selectRowLabel={(plan) =>
                  t("选择 Plan {name}", { name: plan.name })
                }
                openRowLabel={(plan) =>
                  t("编辑 {name}", { name: plan.name })
                }
                searchText={(plan) => [plan.name, taskName(tasks, plan.task_id), plan.version]}
                searchPlaceholder={t("搜索名称或 Task")}
                filters={[{
                  id: "task",
                  label: t("Task"),
                  options: tasks.map(task => ({ value: task.id, label: task.name })),
                  value: plan => plan.task_id
                }]}
                noResultsContent={t("没有匹配的 Plan")}
                columns={[
                  {
                    id: "name",
                    header: t("Plan"),
                    primary: true,
                    sortValue: plan => plan.name,
                    cell: (plan) => (
                      <span>
                        <span className="resource-cell-primary">{plan.name}</span>
                        <span className="resource-cell-secondary">
                          v{plan.version}
                        </span>
                      </span>
                    )
                  },
                  {
                    id: "task",
                    header: t("Task"),
                    sortValue: plan => taskName(tasks, plan.task_id),
                    cell: (plan) => taskName(tasks, plan.task_id)
                  },
                  {
                    id: "solutions",
                    header: t("Solutions"),
                    align: "right",
                    sortValue: plan =>
                      (plan.solution_revisions ?? []).length ||
                      plan.candidate_solution_ids.length,
                    cell: (plan) =>
                      (plan.solution_revisions ?? []).length ||
                      plan.candidate_solution_ids.length
                  },
                  {
                    id: "evaluations",
                    header: t("评测绑定"),
                    align: "right",
                    sortValue: plan => plan.evaluation_bindings?.length ?? 0,
                    cell: (plan) => plan.evaluation_bindings?.length ?? 0
                  },
                  {
                    id: "created",
                    header: t("固定时间"),
                    align: "right",
                    sortValue: plan => plan.created_at,
                    cell: (plan) => formatDate(plan.created_at)
                  }
                ]}
              />
            </div>
          </>
        )}
      </WorkbenchSection>

      <Sheet
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open) closePlan();
        }}
      >
        <SheetContent side="right" className="workbench-sheet detail-drawer-wide" closeDisabled={editor.saving}>
          <SheetHeader><SheetTitle>{activePlan ? t("编辑评测计划") : t("资源详情")}</SheetTitle></SheetHeader>
          {activePlan ? <>
            <ResourceEditorWorkspace key={activePlan.id} name={activePlan.name} version={activePlan.version} saving={editor.saving}
              actions={<DeleteResourceAction resource={{ kind: "plans", id: activePlan.id }} name={activePlan.name} onDeleted={closePlan} />}
              contextLabel={t("执行与结果")} context={<PlanDetail planIdOverride={activePlan.id} embedded />}>
              <PlanEditor key={activePlan.id} plan={activePlan} onSaving={editor.setSaving} onCancel={closePlan} onSaved={plan => {
                if (editor.current.current !== selectedId) return;
                setSelectedPlan(plan); invalidatePlanning();
                void navigate({ to: "/plans/$planId", params: { planId: plan.id } });
              }} />
            </ResourceEditorWorkspace>
          </> : <ResourceDetailState state={routedPlan} onClose={closePlan} />}
        </SheetContent>
      </Sheet>

      <Sheet open={builderOpen} onOpenChange={setBuilderOpen}>
        <SheetContent side="right" className="workbench-sheet detail-drawer-wide">
          <SheetHeader>
            <SheetTitle help={t("选择 Task、数据版本、Solutions 和评测方法，保存为不可变组合。") }>{t("新建 BenchmarkPlan")}</SheetTitle>
          </SheetHeader>
          <div className="detail-drawer-body">
            <PlanBuilder
              tasks={tasks}
              datasets={datasets}
              solutions={solutions}
              onCreated={(plan) => {
                setBuilderOpen(false);
                invalidatePlanning();
                setSelectedPlan(plan);
                void navigate({ to: "/plans/$planId", params: { planId: plan.id } });
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function PlanDetail({
  planIdOverride,
  embedded = false
}: {
  planIdOverride?: string;
  embedded?: boolean;
} = {}) {
  const params = useParams({ strict: false }) as { planId?: string };
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { plans, tasks, solutions, invalidatePlanning } = useWorkspaceData();
  const detail = useResourceDetail("plan", planIdOverride ?? params.planId, plans, api.plan);
  const plan = detail.data;
  const availability = useQuery({ queryKey: ["plan-availability", plan?.id], queryFn: () => api.planAvailability(plan!.id), enabled: Boolean(plan) });
  const executions = useQuery({
    queryKey: ["plan-executions", plan?.id],
    queryFn: () => api.planExecutions(plan!.id),
    enabled: Boolean(plan),
    refetchInterval: (query) => query.state.data?.items.some((item) => ["queued", "running"].includes(item.status)) ? 3000 : false
  });
  const latestExecution = executions.data?.items[0];
  const matrix = useQuery({
    queryKey: ["plan-matrix", latestExecution?.id, latestExecution?.status],
    queryFn: () => api.planMatrix(latestExecution!.id),
    enabled: Boolean(latestExecution),
    refetchInterval: () => latestExecution && ["queued", "running"].includes(latestExecution.status) ? 3000 : false
  });
  const execute = useMutation({
    mutationFn: () => api.executePlan(plan!.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["plan-executions", plan?.id] });
      void queryClient.invalidateQueries({ queryKey: ["runs"] });
      invalidatePlanning();
    }
  });

  useEffect(() => {
    if (!execute.isSuccess) return;
    const frame = requestAnimationFrame(() => {
      document.querySelector(".run-execution-arrival")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [execute.isSuccess]);

  if (!plan) {
    return <ResourceDetailState state={detail} onClose={() => void navigate({ to: "/plans" })} />;
  }

  const boundSolutions = (plan.solution_revisions ?? [])
    .map((reference) => solutions.find((item) => item.id === reference.solution_id))
    .filter((item): item is Solution => Boolean(item));
  const task = tasks.find((item) => item.id === plan.task_id);
  const identity = (
    <>
      <Badge variant="secondary">v{plan.version}</Badge>
      <Badge variant="outline">{task?.name ?? t("未知 Task")}</Badge>
      <Badge variant="outline">{plan.evaluation_bindings?.length ?? 0} {t("个评测绑定")}</Badge>
    </>
  );

  return (
    <div className={embedded ? "page-stack embedded-detail" : "page-stack"}>
      {!embedded ? <PageHeader
        title={plan.name}
        meta={identity}
        actions={
          embedded ? undefined : (
            <>
              <Link className="action-link" to="/plans">
                {t("返回目录")}
              </Link>
              <Button
                variant="primary"
                pending={execute.isPending}
                disabled={execute.isPending || !availability.data?.executable}
                onClick={() => execute.mutate()}
              >
                <Play size={15} />
                {t("执行 Plan")}
              </Button>
            </>
          )
        }
      /> : null}
      {execute.error ? <InlineError>{formatError(execute.error)}</InlineError> : null}
      {execute.isSuccess ? <div className="run-execution-arrival" role="status" aria-live="polite"><span className="run-arrival-mark"><Check size={17} /></span><div><strong>{t("执行请求已接受")}</strong><p>{t("Plan 执行已排入工作队列；状态将在运行目录更新。")}</p></div></div> : null}
      {availability.error ? <InlineError>{formatError(availability.error)}</InlineError> : null}
      {availability.data && !availability.data.executable ? <div className="plan-deleted-resource-notice" role="status">
        <div className="help-heading"><strong>{t("此计划引用了已删除的评测要素，无法再次执行。")}</strong><HelpTooltip label={t("此计划引用了已删除的评测要素，无法再次执行。")}>{t("已有运行、结果和报告仍可查看。请重新选择有效要素创建计划。")}</HelpTooltip></div>
        <ul>{availability.data.blockers.map(ref => <li key={`${ref.kind}:${ref.id}:${ref.version ?? ""}`}><code>{ref.id}{ref.version ? ` · v${ref.version}` : ""}</code></li>)}</ul>
      </div> : null}
      {embedded ? (
        <div className="embedded-plan-actions">
          <div className="page-header-meta">{identity}</div>
          <div className="help-heading"><Button
            variant="primary"
            pending={execute.isPending}
            disabled={execute.isPending || !availability.data?.executable}
            onClick={() => execute.mutate()}
          >
            <Play size={15} />
            {t("执行 Plan")}
          </Button><HelpTooltip label={t("执行 Plan")}>{t("执行使用已保存的计划配置，不包含尚未保存的修改。")}</HelpTooltip></div>
        </div>
      ) : null}

      <div className="overview-grid overview-grid-wide">
      <WorkbenchSection
        title={t("冻结快照")}
        motionOrder={0}
      >
          <dl className="detail-ledger">
            <div>
              <dt>{t("TaskRevision")}</dt>
              <dd>
                {task?.name ?? t("未知 Task")} · v{plan.task_version}
              </dd>
            </div>
            <div>
              <dt>{t("DatasetVersion")}</dt>
              <dd>{plan.dataset_version_id ? t("已固定") : t("未提供")}</dd>
            </div>
            <div>
              <dt>{t("Solutions")}</dt>
              <dd>{boundSolutions.length}</dd>
            </div>
            <div>
              <dt>{t("重复次数")}</dt>
              <dd>{plan.repetitions}</dd>
            </div>
          </dl>
          <div className="snapshot-ledger">
            <span>{t("随机种子")}</span>
            <strong>{plan.random_seed}</strong>
            <span>{t("并发度")}</span>
            <strong>{plan.execution_policy.concurrency ?? t("默认")}</strong>
            <span>{t("超时")}</span>
            <strong>{plan.execution_policy.request_timeout_ms ?? t("默认")}</strong>
          </div>
        </WorkbenchSection>

        <WorkbenchSection
          title={t("解决方案")}
          motionOrder={1}
        >
          <div className="ledger-list">
            {boundSolutions.map((solution) => (
              <Link
                key={solution.id}
                to="/solutions/$solutionId"
                params={{ solutionId: solution.id }}
                className="ledger-row"
              >
                <span className="ledger-icon">
                  <FlaskConical size={16} />
                </span>
                <span className="ledger-copy">
                  <strong>{solution.name}</strong>
                  <small>
                    {solution.solution_template_id} · v{solution.solution_template_version}
                  </small>
                </span>
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </WorkbenchSection>
      </div>

      <WorkbenchSection
        title={t("评测绑定")}
        motionOrder={2}
      >
        {plan.evaluation_bindings?.length ? (
          <div className="binding-list">
            {plan.evaluation_bindings.map((binding) => (
              <article key={`${binding.name}-${binding.template_id}`}>
                <header>
                  <div>
                    <strong>{binding.name}</strong>
                    <span>
                      {binding.template_id} · v{binding.template_version}
                    </span>
                  </div>
                  <Badge variant="outline">{binding.metrics?.length ?? 0} {t("指标")}</Badge>
                </header>
                <div className="binding-metrics">
                  {(binding.metrics ?? []).map((metric) => (
                    <span key={metric.name}>
                      {metricLabel(metric.name)}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState text={t("旧 Plan 没有 EvaluationBinding 快照")} compact />
        )}
      </WorkbenchSection>

      <WorkbenchSection
        title={t("执行矩阵")}
        motionOrder={3}
        action={
          latestExecution ? (
            <span className="header-note">
              {t("最近执行")}{formatDate(latestExecution.created_at)} · {latestExecution.item_count} Runs
            </span>
          ) : undefined
        }
      >
        {matrix.isLoading ? (
          <LoadingState text={t("正在加载执行矩阵")} />
        ) : (matrix.data?.items.length ?? 0) === 0 ? (
          <EmptyState text={t("执行 Plan 后显示 Run 矩阵")} compact />
        ) : (
          <ExecutionMatrix items={matrix.data?.items ?? []} solutions={solutions} />
        )}
      </WorkbenchSection>
      {latestExecution && ["queued", "running"].includes(latestExecution.status) ? (
        <WorkbenchSection title={t("决策证据")}>
          <LoadingState text={t("等待执行完成后生成决策证据")} />
        </WorkbenchSection>
      ) : <DecisionEvidence executionId={latestExecution?.id} />}
    </div>
  );
}

export function PlanDetailPage() {
  const params = useParams({ strict: false }) as { planId?: string };
  return <PlansPage selectedId={params.planId} />;
}

function PlanBuilder({
  tasks,
  datasets,
  solutions,
  onCreated
}: {
  tasks: ReturnType<typeof useWorkspaceData>["tasks"];
  datasets: ReturnType<typeof useWorkspaceData>["datasets"];
  solutions: ReturnType<typeof useWorkspaceData>["solutions"];
  onCreated: (plan: BenchmarkPlan) => void;
}) {
  const evaluations = useQuery({
    queryKey: ["evaluation-templates"],
    queryFn: () => api.evaluationTemplates()
  });
  const [name, setName] = useState("");
  const [taskId, setTaskID] = useState(tasks[0]?.id ?? "");
  const [datasetId, setDatasetID] = useState(datasets[0]?.id ?? "");
  const [versionId, setVersionID] = useState("");
  const [solutionIds, setSolutionIds] = useState<string[]>(
    solutions[0] ? [solutions[0].id] : []
  );
  const [solutionSelectionTouched, setSolutionSelectionTouched] = useState(false);
  const [evaluationKeys, setEvaluationKeys] = useState<string[]>([]);
  const [parameters, setParameters] = useState<Record<string, Record<string, unknown>>>({});
  const calculationFields = useRef<HTMLDivElement>(null);
  const [metricDrafts, setMetricDrafts] = useState<Record<string, string>>({});
  const [metricBindings, setMetricBindings] = useState<Record<string, EvaluationMetricBinding[]>>({});
  const [execution, setExecution] = useState<Record<string, unknown>>({ repetitions: 1, random_seed: 42, execution_policy: { version: "production-realism/v1", concurrency: 4, retry_limit: 1, request_timeout_ms: 60000 } });
  const repetitions = Number(execution.repetitions);
  const [error, setError] = useState("");

  const versions = useQuery({
    queryKey: ["plan-dataset-versions", datasetId],
    queryFn: () => api.datasetVersions(datasetId),
    enabled: Boolean(datasetId)
  });
  useEffect(() => {
    setVersionID(versions.data?.items.at(-1)?.id ?? "");
  }, [versions.data]);
  useEffect(() => {
    if (!taskId && tasks[0]) setTaskID(tasks[0].id);
  }, [taskId, tasks]);
  useEffect(() => {
    if (!datasetId && datasets[0]) setDatasetID(datasets[0].id);
  }, [datasetId, datasets]);

  const compatibleSolutions = useMemo(
    () => solutions.filter((solution) => solution.task_id === taskId),
    [solutions, taskId]
  );
  const firstCompatibleSolutionId = compatibleSolutions[0]?.id ?? "";
  useEffect(() => {
    if (solutionSelectionTouched) return;
    setSolutionIds((current) => {
      if (!firstCompatibleSolutionId) return current.length === 0 ? current : [];
      return current.length === 1 && current[0] === firstCompatibleSolutionId
        ? current
        : [firstCompatibleSolutionId];
    });
  }, [firstCompatibleSolutionId, solutionSelectionTouched]);
  const availableEvaluations = evaluations.data?.items ?? [];
  const evaluationItems = evaluationKeys
    .map((key) =>
      availableEvaluations.find((template) => `${template.id}@${template.version}` === key)
    )
    .filter((template): template is EvaluationTemplate => Boolean(template));
  const task = tasks.find((item) => item.id === taskId);
  const selectedVersion = versions.data?.items.find((version) => version.id === versionId);
  const create = useMutation({
    mutationFn: () => {
      if (!task || !selectedVersion || solutionIds.length === 0 || evaluationItems.length === 0) {
        throw new Error(t("请完成 Task、DatasetVersion、Solution 与评测方法选择"));
      }
      validateEditorFields(calculationFields.current);
      for (const template of evaluationItems) { const draft = metricDrafts[`${template.id}@${template.version}`]; if (draft) { const values: unknown = JSON.parse(draft); if (!Array.isArray(values)) throw new Error(t("指标必须是列表")); } }
      const bindings = evaluationItems.map<EvaluationBinding>((template) => ({
        version: "evaluation-binding/v1",
        name: template.name,
        template_id: template.id,
        template_version: template.version,
        parameters: parameters[`${template.id}@${template.version}`] ?? {},
        metrics: metricBindings[`${template.id}@${template.version}`] ?? template.metrics.map<EvaluationMetricBinding>((metric) => ({
          name: metric.name,
        }))
      }));
      validateMetricBindings(bindings);
      return api.createPlan({
        name: name || `${task.name} ${t("评测计划")}`,
        version: "1",
        task_id: task.id,
        task_version: task.version,
        dataset_version_id: selectedVersion.id,
        solution_revisions: solutionIds.map((id) => ({
          solution_id: id,
          version: solutions.find((solution) => solution.id === id)?.version ?? "1"
        })),
        evaluation_bindings: bindings,
        repetitions,
        random_seed: Number(execution.random_seed),
        execution_policy: execution.execution_policy
      });
    },
    onSuccess: onCreated,
    onError: (reason) => setError(formatError(reason))
  });

  const incompleteParameters = evaluationItems.flatMap((template) => {
    const key = `${template.id}@${template.version}`;
    const missing = missingRequiredParameters(
      template.parameters ?? [],
      parameters[key] ?? {}
    );
    return missing.map((name) => `${template.name}.${name}`);
  });
  const valid =
    Boolean(task) &&
    Boolean(selectedVersion) &&
    solutionIds.length > 0 &&
    evaluationItems.length > 0 &&
    incompleteParameters.length === 0;

  return (
    <EditorForm steps={[{ key: "plan-context", label: t("实验上下文") }, { key: "plan-solutions", label: t("参评方案") }, { key: "plan-evaluations", label: t("评测方法") }, { key: "plan-execution", label: t("执行设置") }, { key: "review", label: t("Plan 摘要") }]} disabled={create.isPending} className="plan-builder editor-form" ref={calculationFields}>
      <div className="plan-builder-main">
          <EditorSection name="plan-context" title={t("实验上下文")} hint={t("TaskRevision 与 DatasetVersion")}>
            <div className="form-grid">
              <Field label={t("计划名称")} width="long" wide>
                <Input
                  value={name}
                  placeholder={t("例如：分类模型 Q3 对比")}
                  onChange={(event) => setName(event.target.value)}
                />
              </Field>
              <Field label={t("Task")}>
                <LibrarySelect
                  ariaLabel={t("Task")}
                  value={taskId}
                  onChange={(nextValue) => {
                    setTaskID(nextValue);
                    setSolutionIds([]);
                    setSolutionSelectionTouched(false);
                  }}
                  placeholder={t("选择 Task")}
                  options={[
                    { value: "", label: t("选择 Task") },
                    ...tasks.map((item) => ({
                      value: item.id,
                      label: `${item.name} · v${item.version}`,
                      textValue: item.name
                    }))
                  ]}
                />
              </Field>
              <Field label={t("Dataset")}>
                <LibrarySelect
                  ariaLabel={t("Dataset")}
                  value={datasetId}
                  onChange={setDatasetID}
                  placeholder={t("选择 Dataset")}
                  options={[
                    { value: "", label: t("选择 Dataset") },
                    ...datasets.map((dataset) => ({
                      value: dataset.id,
                      label: dataset.name,
                      textValue: dataset.name
                    }))
                  ]}
                />
              </Field>
              <Field label={t("DatasetVersion")} width="compact">
                <LibrarySelect
                  ariaLabel={t("DatasetVersion")}
                  value={versionId}
                  onChange={setVersionID}
                  placeholder={t("选择版本")}
                  options={[
                    { value: "", label: t("选择版本") },
                    ...(versions.data?.items ?? []).map((version) => ({
                      value: version.id,
                      label: `v${version.version} · ${version.case_count} ${t("Case")}`
                    }))
                  ]}
                />
              </Field>
            </div>
          </EditorSection>

          <EditorSection name="plan-solutions" title={t("Solutions")} hint={t("只显示绑定当前 TaskRevision 的实例")}>
            {compatibleSolutions.length === 0 ? (
              <div className="compact-empty">
                <div>
                  <div className="help-heading"><strong>{t("当前 Task 没有 Solution")}</strong><HelpTooltip label={t("创建")}>{t("先从 SolutionTemplate 创建实例。")}</HelpTooltip></div>
                </div>
                <Link className="text-action" to="/solutions">
                  {t("创建")}</Link>
              </div>
            ) : (
              <div className="selection-grid">
                {compatibleSolutions.map((solution) => (
                  <SelectionCard
                    key={solution.id}
                    selected={solutionIds.includes(solution.id)}
                    title={solution.name}
                    subtitle={`${solution.solution_template_id || solution.provider || t("本地配置")} · v${
                      solution.solution_template_version || solution.version
                    }`}
                    meta={<Badge variant="outline">v{solution.version}</Badge>}
                    onToggle={(selected) =>
                      {
                        setSolutionSelectionTouched(true);
                        setSolutionIds((current) =>
                          selected
                            ? [...current, solution.id]
                            : current.filter((id) => id !== solution.id)
                        );
                      }
                    }
                  />
                ))}
              </div>
            )}
          </EditorSection>

          <EditorSection name="plan-evaluations" title={t("评测绑定")} hint={t("模板版本、参数与产出指标")}>
            {evaluations.isLoading ? (
              <LoadingState text={t("正在加载评测模板")} />
            ) : availableEvaluations.length === 0 ? (
              <EmptyState text={t("没有可用的 EvaluationTemplate")} compact />
            ) : (
              <div className="selection-grid">
                {availableEvaluations.map((template) => {
                  const key = `${template.id}@${template.version}`;
                  return (
                    <SelectionCard
                      key={key}
                      selected={evaluationKeys.includes(key)}
                      title={template.name}
                      subtitle={`${methodLabel(template.method_kind)} · ${template.metrics
                        .map((metric) => metricLabel(metric.name))
                        .join("、")}`}
                      meta={<Badge variant="outline">v{template.version}</Badge>}
                      onToggle={(selected) =>
                        setEvaluationKeys((current) =>
                          selected
                            ? [...current, key]
                            : current.filter((item) => item !== key)
                        )
                      }
                    />
                  );
                })}
              </div>
            )}
            <div className="binding-editors">
              {evaluationItems.map((template) => {
                const key = `${template.id}@${template.version}`;
                return (
                  <div className="binding-editor" key={key}>
                    <header>
                      <strong>{template.name}</strong>
                      <span>
                        {template.metrics.length} {t("指标 ·")}{" "}
                        {referencePolicyLabel(template.reference_policy)}
                      </span>
                    </header>
                    <ParameterFields
                      parameters={template.parameters ?? []}
                      values={parameters[key] ?? {}}
                      onChange={(values) =>
                        setParameters((current) => ({ ...current, [key]: values }))
                      }
                    />
                    <ConfigurationEditor label={t("指标配置")} root="array" validateValue={metrics => validateMetricBindings([{ metrics }])} value={metricDrafts[key] ?? JSON.stringify(metricBindings[key] ?? template.metrics.map(metric => ({ name: metric.name })), null, 2)} onChange={text => { setMetricDrafts(current => ({ ...current, [key]: text })); try { const values: unknown = JSON.parse(text); if (Array.isArray(values)) setMetricBindings(current => ({ ...current, [key]: values as EvaluationMetricBinding[] })); } catch { /* Preserve malformed JSON so saving can report it. */ } }} renderVisual={values => <PlanMetricFields definitions={template.metrics} value={values} task={task} allowFormula={template.method_kind === "deterministic" || template.method_kind === "performance-cost"} parameters={{ ...Object.fromEntries((template.parameters ?? []).filter(p => p.default !== undefined).map(p => [p.name, p.default])), ...(parameters[key] ?? {}) }} onChange={metrics => { setMetricDrafts(current => ({ ...current, [key]: JSON.stringify(metrics, null, 2) })); setMetricBindings(current => ({ ...current, [key]: metrics as EvaluationMetricBinding[] })); }} />} />
                  </div>
                );
              })}
            </div>
          </EditorSection>

          <EditorSection name="plan-execution" title={t("执行设置")}>
            <PlanExecutionFields value={execution} onChange={setExecution} />
          </EditorSection>
        </div>

        <EditorSection name="review" title={t("Plan 摘要")}><aside className="plan-summary">
          <h4>{name || task?.name || t("未命名实验")}</h4>
          <dl>
            <div>
              <dt>{t("Task")}</dt>
              <dd>{task ? `${task.name} v${task.version}` : t("未选择")}</dd>
            </div>
            <div>
              <dt>{t("数据版本")}</dt>
              <dd>
                {selectedVersion
                  ? `v${selectedVersion.version} · ${selectedVersion.case_count} ${t("Case")}`
                  : t("未选择")}
              </dd>
            </div>
            <div>
              <dt>{t("Solutions")}</dt>
              <dd>{solutionIds.length}</dd>
            </div>
            <div>
              <dt>{t("评测绑定")}</dt>
              <dd>{evaluationItems.length}</dd>
            </div>
            <div>
              <dt>{t("预计 Runs")}</dt>
              <dd>{solutionIds.length * repetitions}</dd>
            </div>
          </dl>
          <div className="plan-summary-state">
            {valid ? (
              <>
                <strong>{t("兼容性检查通过")}</strong>
                <HelpTooltip label={t("保存说明")}>{t("创建时会生成不可变 Plan snapshot。")}</HelpTooltip>
              </>
            ) : (
              <>
                <strong>{t("组合尚未完成")}</strong>
                <HelpTooltip label={t("组合尚未完成")}>{t("完成必选资源和评测参数后启用创建。")}</HelpTooltip>
              </>
            )}
          </div>
          {incompleteParameters.length > 0 ? (
            <p className="workbench-field-error">
              {t("缺少参数：")}{incompleteParameters.slice(0, 4).join("、")}
            </p>
          ) : null}
          {error ? <InlineError>{error}</InlineError> : null}
        </aside></EditorSection>
        <div className="sheet-actions plan-builder-actions">
          <EditorStepActions /><EditorFinalAction><Button
            variant="primary"
            pending={create.isPending}
            disabled={!valid || create.isPending}
            onClick={() => create.mutate()}
          >
            <Plus size={15} />
            {t("创建 Plan")}
          </Button><HelpTooltip label={t("创建 Plan")}>{t("创建时会生成不可变 Plan snapshot。")}</HelpTooltip></EditorFinalAction>
        </div>
    </EditorForm>
  );
}

function ExecutionMatrix({
  items,
  solutions
}: {
  items: PlanMatrixItem[];
  solutions: Solution[];
}) {
  return (
    <div className="matrix-grid">
      {items.map((item) => {
        const solution = solutions.find((candidate) => candidate.id === item.solution_id);
        return (
          <Link
            key={item.id}
            to="/runs/$runId"
            params={{ runId: item.run_id }}
            className="matrix-card"
          >
            <header>
              <FlaskConical size={15} />
              <strong>{solution?.name ?? t("Solution")}</strong>
              <StatusBadge status={item.status} />
            </header>
            <dl>
              <div>
                <dt>{t("重复")}</dt>
                <dd>#{item.repetition + 1}</dd>
              </div>
              <div>
                <dt>{t("随机种子")}</dt>
                <dd>{item.random_seed}</dd>
              </div>
            </dl>
          </Link>
        );
      })}
    </div>
  );
}

function methodLabel(method: EvaluationTemplate["method_kind"]) {
  return {
    deterministic: t("确定性指标"),
    "performance-cost": t("性能与成本"),
    "llm-judge": "LLM Judge",
    "human-review": t("人工评审"),
    "python-plugin": t("指标插件")
  }[method];
}

function referencePolicyLabel(policy: EvaluationTemplate["reference_policy"]) {
  return {
    none: t("无需参考数据"),
    optional: t("参考数据可选"),
    required: t("需要参考数据")
  }[policy];
}

function downloadPlans(plans: BenchmarkPlan[]) {
  const json = JSON.stringify(plans, null, 2) + "\n";
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `benchmark-plans-${plans.length}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

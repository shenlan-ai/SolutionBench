import { ResourceEditorWorkspace } from "../components/resource-editor-workspace";
import { HelpTooltip } from "../components/help-tooltip";
import { useResourceDetail } from "../useResourceDetail";
import { ResourceDetailState } from "../components/resource-detail-state";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { SlTabs } from "@shenlan/ui";
import { Download, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { api } from "../api";
import { DeleteResourceAction } from "../components/resource-deletion";
import { SolutionEditor } from "../components/resource-editors";
import { EditorSection, EditorForm, EditorStepActions, EditorFinalAction } from "../components/editor-section";
import { SolutionInstanceNameField } from "../components/solution-instance-name";
import { solutionTemplateParameters, validateInstanceName } from "../solutionInstanceName";
import { useResourceEditing } from "../useResourceEditing";
import { LibrarySearchField, LibrarySelect } from "../components/library-controls";
import { ResourceTable } from "../components/resource-table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle
} from "../components/shenlan-controls";
import { t, useI18n } from "../i18n";
import { localizedTemplateValue } from "../labels";
import type { Solution, SolutionTemplate, Task, TemplateParameter } from "../types";
import {
  Button,
  EmptyState,
  Field,
  formatDate,
  formatError,
  InlineError,
  LoadingState,
  parseJSONObject
} from "../ui";
import {
  HeaderCount,
  JSONDisclosure,
  PageHeader,
  ParameterFields,
  SelectionActionBar,
  WorkbenchSection,
  missingRequiredParameters
} from "../workbench";
import { useWorkspaceData } from "../WorkspaceContext";

export function SolutionsPage({ selectedId }: { selectedId?: string }) {
  useI18n();
  const navigate = useNavigate();
  const { solutions, tasks, tasksLoading, invalidateSolutions, solutionsLoading } =
    useWorkspaceData();
  const templates = useQuery({
    queryKey: ["solution-templates"],
    queryFn: () => api.solutionTemplates()
  });
  const [query, setQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const editor = useResourceEditing(selectedId);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return solutions.filter((solution) => {
      if (taskFilter && solution.task_id !== taskFilter) return false;
      if (!normalized) return true;
      return [
        solution.name,
        solution.solution_template_id,
        taskName(tasks, solution.task_id)
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [query, solutions, taskFilter, tasks]);
  const routedSolution = useResourceDetail("solution", selectedId, solutions, api.solution);
  const activeSolution = routedSolution.data;
  const closeSolution = () => {
    if (editor.saving) return;
    if (selectedId) void navigate({ to: "/solutions" });
  };
  const selectedSolutions = solutions.filter((solution) =>
    selectedKeys.has(solution.id)
  );
  const solutionPageLoading = solutionsLoading || tasksLoading;
  const openSolution = (solution: Solution) => {
    void navigate({
      to: "/solutions/$solutionId",
      params: { solutionId: solution.id }
    });
  };

  return (
    <div className="page-stack">
      <PageHeader
        title={t("方案实例")}
        description={t(
          "由方案模板填入参数后生成并固化。"
        )}
        meta={
          <HeaderCount loading={solutionPageLoading}>
            {t("{count} 个不可变实例", { count: solutions.length })}
          </HeaderCount>
        }
        actions={
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} />
            {t("创建 Solution")}
          </Button>
        }
      />

      <WorkbenchSection
        title={t("实例目录")}
        action={
          <div className="filter-row">
            <LibrarySearchField
              ariaLabel={t("搜索 Solution")}
              placeholder={t("搜索名称或模板")}
              value={query}
              onChange={setQuery}
            />
            <LibrarySelect
              ariaLabel={t("按 Task 筛选")}
              value={taskFilter}
              onChange={setTaskFilter}
              options={[
                { value: "", label: t("全部 Task") },
                ...tasks.map((task) => ({
                  value: task.id,
                  label: task.name,
                  textValue: task.name
                }))
              ]}
            />
          </div>
        }
      >
        <SelectionActionBar visible={selectedSolutions.length > 0}>
            <span>{t("已选择 {count} 项", { count: selectedSolutions.length })}</span>
            <div className="selection-bar-actions">
              <Button
                variant="quiet"
                onClick={() => downloadSolutions(selectedSolutions)}
              >
                <Download size={14} />
                {t("导出选中")}
              </Button>
              <Button variant="ghost" onClick={() => setSelectedKeys(new Set())}>
                {t("清除选择")}
              </Button>
            </div>
        </SelectionActionBar>
        {solutionPageLoading ? (
          <LoadingState text={t("正在加载 Solution")} />
        ) : solutions.length === 0 ? (
          <EmptyState text={t("还没有 Solution")} compact />
        ) : filtered.length === 0 ? (
          <EmptyState text={t("没有匹配的 Solution")} compact />
        ) : (
          <div className="resource-table-shell">
            <ResourceTable
              items={filtered}
              rowKey={(solution) => solution.id}
              onOpen={openSolution}
              selectedKeys={selectedKeys}
              onSelectedKeysChange={setSelectedKeys}
              selectAllLabel={t("选择全部 Solution")}
              selectRowLabel={(solution) =>
                t("选择 Solution {name}", { name: solution.name })
              }
              openRowLabel={(solution) =>
                t("编辑 {name}", { name: solution.name })
              }
              columns={[
                {
                  id: "name",
                  header: t("方案"),
                  primary: true,
                  cell: (solution) => (
                    <span>
                      <span className="resource-cell-primary">{solution.name}</span>
                      <span className="resource-cell-secondary">
                        v{solution.version}
                      </span>
                    </span>
                  )
                },
                {
                  id: "task",
                  header: t("目标任务"),
                  cell: (solution) => taskName(tasks, solution.task_id)
                },
                {
                  id: "template",
                  header: t("来源模板"),
                  cell: (solution) => (
                    <span>
                      <span className="resource-cell-primary">
                        {templateName(templates.data?.items ?? [], solution)}
                      </span>
                      <span className="resource-cell-secondary">
                        v{solution.solution_template_version || "—"}
                      </span>
                    </span>
                  )
                },
                {
                  id: "created",
                  header: t("固化时间"),
                  align: "right",
                  cell: (solution) => formatDate(solution.created_at)
                }
              ]}
            />
          </div>
        )}
      </WorkbenchSection>

      <Sheet
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open) closeSolution();
        }}
      >
        <SheetContent side="right" className="workbench-sheet solution-detail-drawer" closeDisabled={editor.saving}>
          <SheetHeader><SheetTitle>{activeSolution ? t("编辑方案") : t("资源详情")}</SheetTitle></SheetHeader>
          {activeSolution ? <>
            <ResourceEditorWorkspace key={activeSolution.id} name={activeSolution.name} version={activeSolution.version} saving={editor.saving}
              actions={<DeleteResourceAction resource={{ kind: "solutions", id: activeSolution.id }} name={activeSolution.name} onDeleted={closeSolution} />}
              contextLabel={t("固化快照")} context={<SolutionDetailPanel solution={activeSolution} templates={templates.data?.items ?? []} />}>
              {templates.isLoading || tasksLoading ? <LoadingState text={t("正在加载模板")} /> : <SolutionEditor key={activeSolution.id} solution={activeSolution} templates={templates.data?.items ?? []} tasks={tasks} onSaving={editor.setSaving} onCancel={closeSolution} onSaved={solution => {
                if (editor.current.current !== selectedId) return;
                invalidateSolutions();
                void navigate({ to: "/solutions/$solutionId", params: { solutionId: solution.id } });
              }} />}
            </ResourceEditorWorkspace>
          </> : <ResourceDetailState state={routedSolution} onClose={closeSolution} />}
        </SheetContent>
      </Sheet>

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent side="right" className="workbench-sheet">
          <SheetHeader>
            <SheetTitle>{t("创建 Solution")}</SheetTitle>
          </SheetHeader>
          <CreateSolutionForm
            templates={templates.data?.items ?? []}
            tasks={tasks}
            onClose={() => setCreateOpen(false)}
            onChanged={invalidateSolutions}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

function SolutionDetailPanel({
  solution,
  templates
}: {
  solution: Solution;
  templates: SolutionTemplate[];
}) {
  const { tasks } = useWorkspaceData();
  const config = solution.manifest?.config ?? {};
  return (
    <>
      <div className="solution-identity-summary">
        <div>
          <span>{t("来源模板")}</span>
          <strong>{templateName(templates, solution)}</strong>
          <small>v{solution.solution_template_version || "—"} · {providerName(solution.provider)}</small>
        </div>
        <div>
          <span>{t("目标任务")}</span>
          <strong>{taskName(tasks, solution.task_id)}</strong>
          <small>v{solution.task_version || "—"}</small>
        </div>
        <div>
          <span>{t("固化时间")}</span>
          <strong>{formatDate(solution.created_at)}</strong>
        </div>
      </div>
      <SlTabs
        key={`${solution.id}@${solution.version}`}
        className="solution-detail-tabs"
        defaultValue="parameters"
        ariaLabel={t("方案详情内容")}
        items={[
          {
            id: "parameters",
            label: t("参数"),
            content: <ResolvedParameterList solution={solution} templates={templates} />
          },
          {
            id: "config",
            label: t("执行配置"),
            content: (
              <pre className="solution-config-code">
                <code>{JSON.stringify(config, null, 2)}</code>
              </pre>
            )
          }
        ]}
      />
    </>
  );
}

function ResolvedParameterList({
  solution,
  templates
}: {
  solution: Solution;
  templates: SolutionTemplate[];
}) {
  const parameters = solution.resolved_parameters;
  const entries = Object.entries(parameters ?? {});
  if (entries.length === 0) {
    return (
      <div className="solution-parameter-empty help-heading">
        <strong>{t("没有参数快照")}</strong>
        <HelpTooltip label={t("没有参数快照")}>
          {parameters
            ? t("该实例没有模板参数。")
            : t("该实例由旧数据创建，未记录模板参数；请在执行配置页签查看固化配置。")}
        </HelpTooltip>
      </div>
    );
  }
  const template = templates.find(
    (item) =>
      item.id === solution.solution_template_id &&
      (!solution.solution_template_version ||
        item.version === solution.solution_template_version)
  );
  const definitions = template?.parameters ?? [];
  const grouped = groupResolvedParameters(entries, definitions);
  return (
    <div className="solution-parameter-groups">
      {grouped.map((group) => (
        <section className="solution-parameter-group" key={group.title}>
          <header><h3>{group.title}</h3><span>{group.entries.length}</span></header>
          <ParameterGrid entries={group.entries} />
        </section>
      ))}
    </div>
  );
}

function ParameterGrid({
  entries
}: {
  entries: Array<[string, unknown, string?]>;
}) {
  return (
    <dl className="solution-parameter-grid">
      {entries.map(([name, value, description]) => (
        <div className="solution-parameter-item" data-parameter-name={name} key={name}>
          <dt className="help-heading">
            <code>{name}</code>
            {description ? <HelpTooltip label={name}>{description}</HelpTooltip> : null}
          </dt>
          <dd>
            <ParameterValue value={value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ParameterValue({ value }: { value: unknown }) {
  const text = formatParameterValue(value);
  if ((value !== null && typeof value === "object") || text.includes("\n")) {
    return (
      <pre className="solution-parameter-code">
        <code>{text}</code>
      </pre>
    );
  }
  return <code className="solution-parameter-inline">{text}</code>;
}

function groupResolvedParameters(
  entries: Array<[string, unknown]>,
  definitions: TemplateParameter[]
) {
  const byName = new Map(definitions.map((parameter) => [parameter.name, parameter]));
  const basic: Array<[string, unknown, string?]> = [];
  const advanced: Array<[string, unknown, string?]> = [];
  const other: Array<[string, unknown, string?]> = [];
  for (const [name, value] of entries) {
    const definition = byName.get(name);
    const row: [string, unknown, string?] = [name, value, definition?.description];
    if (!definition) other.push(row);
    else if (definition.advanced) advanced.push(row);
    else basic.push(row);
  }
  return [
    { title: t("基础参数"), entries: basic, advanced: false },
    { title: t("高级参数"), entries: advanced, advanced: true },
    { title: t("其他参数"), entries: other, advanced: false }
  ].filter((group) => group.entries.length > 0);
}

export function SolutionDetailPage() {
  const params = useParams({ strict: false }) as { solutionId?: string };
  return <SolutionsPage selectedId={params.solutionId} />;
}

function CreateSolutionForm({
  templates,
  tasks,
  onClose,
  onChanged
}: {
  templates: SolutionTemplate[];
  tasks: Task[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [templateKey, setTemplateKey] = useState(
    templates[0] ? `${templates[0].id}@${templates[0].version}` : ""
  );
  const template =
    templates.find((item) => `${item.id}@${item.version}` === templateKey) ?? templates[0];
  const [taskId, setTaskID] = useState(tasks[0]?.id ?? "");
  const [parameters, setParameters] = useState<Record<string, unknown>>(() =>
    defaultParameters(template?.parameters ?? [])
  );
  const [advanced, setAdvanced] = useState("{}");
  const [error, setError] = useState("");
  const task = tasks.find((item) => item.id === taskId);
  const definitions = solutionTemplateParameters(template?.parameters);
  let submittedParameters = parameters;
  let parameterError = "";
  try {
    submittedParameters = advanced.trim() === "{}" ? parameters : parseJSONObject(advanced);
  } catch (reason) { parameterError = formatError(reason); }
  const parameterSyntaxError = parameterError;
  if (!parameterSyntaxError) {
    try { validateInstanceName(submittedParameters); }
    catch (reason) { parameterError = formatError(reason); }
  }
  const missing = missingRequiredParameters(definitions, submittedParameters);
  useEffect(() => {
    if (!taskId && tasks[0]) setTaskID(tasks[0].id);
  }, [taskId, tasks]);
  useEffect(() => {
    if (!templateKey && templates[0]) {
      setTemplateKey(`${templates[0].id}@${templates[0].version}`);
      setParameters(defaultParameters(templates[0].parameters ?? []));
    }
  }, [templateKey, templates]);
  const create = useMutation({
    mutationFn: () => {
      if (!template) throw new Error(t("请选择 SolutionTemplate"));
      if (!task) throw new Error(t("请选择 Task"));
      const values = advanced.trim() === "{}" ? parameters : parseJSONObject(advanced);
      validateInstanceName(values);
      return api.instantiateSolution(
        template.id,
        {
          task_id: task.id,
          task_version: task.version,
          parameters: values
        },
        template.version
      );
    },
    onSuccess: (solution) => {
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["solutions"] });
      onChanged();
      onClose();
      void navigate({ to: "/solutions/$solutionId", params: { solutionId: solution.id } });
    },
    onError: (reason) => setError(formatError(reason))
  });

  return (
    <EditorForm steps={[{ key: "basics", label: t("基本信息") }, { key: "parameters", label: t("方案参数") }]} disabled={create.isPending} className="sheet-form editor-form">
      {templates.length === 0 ? (
        <EmptyState text={t("没有可用的 SolutionTemplate")} />
      ) : (
        <>
          <EditorSection name="basics" title={t("基本信息")}>
          <SolutionInstanceNameField value={submittedParameters.name} onChange={(name) => {
            if (advanced.trim() === "{}") setParameters({ ...parameters, name });
            else {
              try { setAdvanced(JSON.stringify({ ...parseJSONObject(advanced), name }, null, 2)); }
              catch (reason) { setError(formatError(reason)); }
            }
          }} />
          <div className="form-grid">
            <Field label={t("SolutionTemplate")}>
              <LibrarySelect
                ariaLabel={t("SolutionTemplate")}
                value={templateKey}
                onChange={(nextKey) => {
                  setTemplateKey(nextKey);
                  const next = templates.find(
                    (item) => `${item.id}@${item.version}` === nextKey
                  );
                  setParameters({ ...defaultParameters(next?.parameters ?? []), name: submittedParameters.name });
                  setAdvanced("{}");
                }}
                options={templates.map((item) => ({
                  value: `${item.id}@${item.version}`,
                  label: `${item.name} · v${item.version}`,
                  textValue: item.name
                }))}
              />
            </Field>
            <Field label={t("Task")}>
              <LibrarySelect
                ariaLabel={t("Task")}
                value={taskId}
                onChange={setTaskID}
                placeholder={t("请选择 Task")}
                options={[
                  { value: "", label: t("请选择 Task") },
                  ...tasks.map((item) => ({
                    value: item.id,
                    label: `${item.name} · v${item.version}`,
                    textValue: item.name
                  }))
                ]}
              />
            </Field>
          </div>
          </EditorSection>
          <EditorSection name="parameters" title={t("方案参数")}>
          {template ? (
            <ParameterFields outputSchema={task?.output_schema}
              parameters={definitions.filter(parameter => parameter.name !== "name")}
              values={parameters}
              onChange={setParameters}
            />
          ) : null}
          {missing.length > 0 ? (
            <p className="workbench-field-error">
              {t("缺少必填参数：{items}", { items: missing.join(", ") })}
            </p>
          ) : null}
          <JSONDisclosure
            summary={t("直接使用 JSON 参数")}
            value={advanced}
            onChange={setAdvanced}
          />
          </EditorSection>
          {parameterError && !parameterSyntaxError && advanced.trim() !== "{}" ? <InlineError>{parameterError}</InlineError> : null}
          {error ? <InlineError>{error}</InlineError> : null}
          <div className="form-action-row">

            <EditorStepActions />
          <EditorFinalAction><Button
              variant="primary"
              pending={create.isPending}
              disabled={
                !template ||
                !task ||
                Boolean(parameterError) ||
                missing.length > 0 ||
                create.isPending
              }
              onClick={() => create.mutate()}
            >
              <Plus size={15} />
              {t("创建 Solution")}
            </Button><HelpTooltip label={t("保存说明")}>{t("实例创建后固定模板来源与配置 Hash。")}</HelpTooltip></EditorFinalAction>
          </div>
        </>
      )}
    </EditorForm>
  );
}

function downloadSolutions(solutions: Solution[]) {
  const json = JSON.stringify(solutions, null, 2) + "\n";
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `solutions-${solutions.length}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function defaultParameters(parameters: TemplateParameter[]) {
  const values: Record<string, unknown> = {};
  for (const parameter of parameters) {
    if (parameter.name === "name") continue;
    if (parameter.default !== undefined) values[parameter.name] = parameter.default;
    else if (parameter.type === "object") values[parameter.name] = {};
    else if (parameter.type === "string-list") values[parameter.name] = [];
    else if (parameter.type === "boolean") values[parameter.name] = false;
  }
  return values;
}

function taskName(tasks: Task[], taskId: string) {
  return tasks.find((task) => task.id === taskId)?.name ?? t("未知 Task");
}

function templateName(templates: SolutionTemplate[], solution: Solution) {
  const template = templates.find(
    (item) =>
      item.id === solution.solution_template_id &&
      (!solution.solution_template_version ||
        item.version === solution.solution_template_version)
  );
  if (template) return localizedTemplateValue(template.name, template.source, "来源模板");
  return solution.solution_template_id || t("本地配置");
}

function providerName(provider: string) {
  return (
    {
      http: t("HTTP 执行"),
      "openai-compatible": t("OpenAI compatible"),
      "python-code": t("Python 执行")
    }[provider] ?? provider
  );
}

function formatParameterValue(value: unknown) {
  if (value === "") return "—";
  if (typeof value === "string") return value;
  return JSON.stringify(value, null, 2);
}

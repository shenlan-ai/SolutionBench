import { useResourceEditing } from "../useResourceEditing";
import { ResourceEditorWorkspace } from "../components/resource-editor-workspace";
import { HelpTooltip } from "../components/help-tooltip";
import { Input } from "../components/shenlan-controls";
import { useResourceDetail } from "../useResourceDetail";
import { ResourceDetailState } from "../components/resource-detail-state";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Download, Plus } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { useTaskDraftGuard } from "../use-task-draft-guard";
import { editorDraftSnapshot } from "../editor-draft";

import { api } from "../api";
import { DeleteResourceAction } from "../components/resource-deletion";
import { LibrarySelect } from "../components/library-controls";
import { ResourceTable } from "../components/resource-table";
import { t, useI18n } from "../i18n";
import { taskKindLabel } from "../labels";
import type { Task } from "../types";
import {
  Button,
  DefinitionGrid,
  Field,
  formatError,
  InlineError,
  LoadingState,
  parseJSONObject
} from "../ui";
import {
  HeaderCount,
  PageHeader,
  SelectionActionBar,
  TableCatalog,
  WorkbenchSection
} from "../workbench";
import { ConfigurationEditor } from "../components/configuration-editor";
import { EditorSection, EditorSaveStatus, EditorForm, EditorStepActions, EditorFinalAction } from "../components/editor-section";
import { taskContractDefinition } from "../resourceConfiguration";
import { editorFieldHasError, validateEditorFields } from "../configurationEditing";
import { useWorkspaceData } from "../WorkspaceContext";

const taskKinds = ["ocr", "tts", "asr", "text-classification"];

export function TasksPage({ selectedId }: { selectedId?: string }) {
  useI18n();
  const navigate = useNavigate();
  const {
    tasks,
    tasksLoading,
    plansLoading,
    solutions,
    solutionsLoading,
    plans,
    invalidateTasks
  } = useWorkspaceData();
  const editor = useResourceEditing(selectedId);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  const routedTask = useResourceDetail("task", selectedId, tasks, api.task);
  const activeTask = routedTask.data;
  const draftGuard = useTaskDraftGuard(Boolean(selectedId), activeTask?.name);
  const closeTask = () => {
    if (editor.saving) return;
    if (selectedId) void navigate({ to: "/tasks" });
  };
  const selectedTasks = tasks.filter((task) => selectedKeys.has(task.id));
  const taskPageLoading = tasksLoading || solutionsLoading || plansLoading;
  const openTask = (task: Task) => {
    void navigate({ to: "/tasks/$taskId", params: { taskId: task.id } });
  };

  if (selectedId) {
    if (!activeTask) {
      return <div className="page-stack">
        <PageHeader title={t("编辑 Task")} />
        <ResourceDetailState state={routedTask} onClose={closeTask} />
      </div>;
    }
    return <>
      <ResourceEditorWorkspace
        key={activeTask.id}
        title={t("编辑 Task")}
        name={activeTask.name}
        version={activeTask.version}
        saving={editor.saving}
        actions={<DeleteResourceAction resource={{ kind: "tasks", id: activeTask.id }} name={activeTask.name} onDeleted={() => { draftGuard.setDirty(false); closeTask(); }} />}
        contextLabel={t("关联资源")}
        context={<TaskRelatedResources task={activeTask} />}
      >
        <TaskForm
          key={activeTask.id}
          initialTask={activeTask}
          onCancel={closeTask}
          onPendingChange={editor.setSaving}
          onDirtyChange={draftGuard.setDirty}
          onSaveReady={draftGuard.registerSave}
          onSavedBeforeLeave={invalidateTasks}
          onCreated={task => {
            invalidateTasks();
            if (editor.current.current !== selectedId) return;
            void navigate({ to: "/tasks/$taskId", params: { taskId: task.id } });
          }}
        />
      </ResourceEditorWorkspace>
      {draftGuard.dialog}
    </>;
  }

  return (
    <div className="page-stack">
      <PageHeader
        title={t("Task 目录")}
        description={t(
          "Task 只定义输入、输出、参考数据与资产契约，不包含指标或评测方法。"
        )}
        meta={
          <HeaderCount loading={taskPageLoading}>
            {t("{count} 个不可变 Task revision", { count: tasks.length })}
          </HeaderCount>
        }
        actions={
          <Button variant="primary" onClick={() => void navigate({ to: "/tasks/new" })}>
            <Plus size={15} />
            {t("新建 Task")}
          </Button>
        }
      />

      <TableCatalog label={t("数据契约")}>
        <SelectionActionBar visible={selectedTasks.length > 0}>
            <span>{t("已选择 {count} 项", { count: selectedTasks.length })}</span>
            <div className="selection-bar-actions">
              <Button
                variant="quiet"
                onClick={() => downloadTasks(selectedTasks)}
              >
                <Download size={14} />
                {t("导出选中")}
              </Button>
              <Button variant="ghost" onClick={() => setSelectedKeys(new Set())}>
                {t("清除选择")}
              </Button>
            </div>
        </SelectionActionBar>
        {taskPageLoading ? (
          <LoadingState text={t("正在加载 Task")} />
        ) : tasks.length === 0 ? (
          <TaskEmpty onCreate={() => void navigate({ to: "/tasks/new" })} />
        ) : (
          <ResourceTable
              items={tasks}
              rowKey={(task) => task.id}
              onOpen={openTask}
              selectedKeys={selectedKeys}
              onSelectedKeysChange={setSelectedKeys}
              title={t("数据契约")}
              selectAllLabel={t("选择当前页全部 Task")}
              selectRowLabel={(task) => t("选择 Task {name}", { name: task.name })}
              openRowLabel={(task) => t("编辑 {name}", { name: task.name })}
              searchText={(task) => [task.name, task.id, task.kind, taskKindLabel(task.kind), ...task.labels]}
              searchPlaceholder={t("搜索名称、类型或标签")}
              filters={[{
                id: "kind",
                label: t("Task 类型"),
                options: taskKinds.map(kind => ({ value: kind, label: taskKindLabel(kind) })),
                value: task => task.kind
              }]}
              noResultsContent={t("没有匹配的 Task")}
              columns={[
                {
                  id: "name",
                  header: t("名称"),
                  primary: true,
                  sortValue: task => task.name,
                  cell: (task) => (
                    <span>
                      <span className="resource-cell-primary">{task.name}</span>
                      <span className="resource-cell-secondary">
                        {taskKindLabel(task.kind) === task.name ? "" : `${taskKindLabel(task.kind)} · `}v{task.version}
                      </span>
                    </span>
                  )
                },
                {
                  id: "input",
                  header: t("输入字段"),
                  sortValue: task => fieldCount(task.input_schema),
                  cell: (task) => fieldCount(task.input_schema)
                },
                {
                  id: "output",
                  header: t("输出字段"),
                  sortValue: task => fieldCount(task.output_schema),
                  cell: (task) => fieldCount(task.output_schema)
                },
                {
                  id: "reference",
                  header: t("参考字段"),
                  sortValue: task => fieldCount(task.reference_schema),
                  cell: (task) => fieldCount(task.reference_schema)
                },
                {
                  id: "solutions",
                  header: t("Solution"),
                  sortValue: task =>
                    solutions.filter((solution) => solution.task_id === task.id).length,
                  cell: (task) =>
                    solutions.filter((solution) => solution.task_id === task.id).length
                },
                {
                  id: "plans",
                  header: t("BenchmarkPlan"),
                  sortValue: task =>
                    plans.filter((plan) => plan.task_id === task.id).length,
                  cell: (task) =>
                    plans.filter((plan) => plan.task_id === task.id).length
                }
              ]}
          />
        )}
      </TableCatalog>
    </div>
  );
}

export function TaskCreatePage() {
  useI18n();
  const navigate = useNavigate();
  const { invalidateTasks } = useWorkspaceData();
  const [saving, setSaving] = useState(false);
  return <ResourceEditorWorkspace
    title={t("新建 Task")}
    name={t("Task 数据契约")}
    help={t("固化数据契约。评测方法与指标变量在 BenchmarkPlan 中绑定。")}
    saving={saving}
  >
    <TaskForm
      onCancel={() => void navigate({ to: "/tasks" })}
      onPendingChange={setSaving}
      onCreated={task => {
        invalidateTasks();
        void navigate({ to: "/tasks/$taskId", params: { taskId: task.id } });
      }}
    />
  </ResourceEditorWorkspace>;
}

function TaskRelatedResources({ task }: { task: ReturnType<typeof useWorkspaceData>["tasks"][number] }) {
  const { solutions, plans, runs } = useWorkspaceData();
  const boundSolutions = solutions.filter((solution) => solution.task_id === task.id);
  const boundPlans = plans.filter((plan) => plan.task_id === task.id);
  const boundRuns = runs.filter((run) => run.task_id === task.id);
  return (
    <>
      <WorkbenchSection
        title={t("关联资源")}
        description={t("只有同一 TaskRevision 的资源可以被新的 Plan 引用。")}
      >
        <DefinitionGrid
          columns={3}
          values={{
            [t("Solution")]: boundSolutions.length,
            [t("BenchmarkPlan")]: boundPlans.length,
            [t("运行记录")]: boundRuns.length
          }}
        />
      </WorkbenchSection>
    </>
  );
}

function TaskForm({ onCreated, initialTask, onCancel, onPendingChange, onDirtyChange, onSaveReady, onSavedBeforeLeave }: {
  onCreated: (task: Task) => void;
  initialTask?: Task;
  onCancel?: () => void;
  onPendingChange?: (pending: boolean) => void;
  onDirtyChange?: (dirty: boolean) => void;
  onSaveReady?: (save: (() => Promise<void>) | undefined) => void;
  onSavedBeforeLeave?: () => void;
}) {
  const [name, setName] = useState(initialTask?.name ?? "");
  const [version, setVersion] = useState(initialTask?.version ?? "1");
  const [kind, setKind] = useState(initialTask?.kind ?? "ocr");
  const [labels, setLabels] = useState(initialTask?.labels.join(", ") ?? "");
  const editorRef = useRef<HTMLFieldSetElement>(null);
  const [advanced, setAdvanced] = useState(() => serializeTaskContract(
    initialTask?.input_schema ?? { type: "object", required: ["text"], properties: { text: { type: "string" } } },
    initialTask?.output_schema ?? { type: "object", required: ["output"], properties: { output: { type: "string" } } },
    initialTask?.reference_schema ?? {}, initialTask?.asset_schema ?? {}
  ));
  const [error, setError] = useState("");
  const savingBeforeLeave = useRef(false);
  const snapshot = editorDraftSnapshot([name, version, kind, labels, advanced]);
  const [initialSnapshot] = useState(snapshot);
  const dirty = snapshot !== initialSnapshot;
  useLayoutEffect(() => {
    onDirtyChange?.(snapshot !== initialSnapshot);
    return () => onDirtyChange?.(false);
  }, [onDirtyChange, snapshot, initialSnapshot]);
  const create = useMutation({
    mutationFn: () => {
      if (!name.trim() || !version.trim()) throw new Error(t("请填写名称和版本。"));
      validateEditorFields(editorRef.current);
      const payload = parseJSONObject(advanced);
      return api.createTask({
        name, version, task_kind: kind, labels: splitList(labels),
        input_schema: contractSchema(payload, "input_schema"),
        output_schema: contractSchema(payload, "output_schema"),
        reference_schema: contractSchema(payload, "reference_schema"),
        asset_schema: contractSchema(payload, "asset_schema")
      });
    },
    onMutate: () => onPendingChange?.(true),
    onSettled: () => onPendingChange?.(false),
    onSuccess: task => {
      onDirtyChange?.(false);
      if (savingBeforeLeave.current) onSavedBeforeLeave?.();
      else onCreated(task);
    },
    onError: (reason) => { const message = formatError(reason); setError(editorFieldHasError(editorRef.current, message) ? "" : message); }
  });
  const { mutateAsync: saveTask } = create;
  useLayoutEffect(() => {
    onSaveReady?.(async () => {
      savingBeforeLeave.current = true;
      try { await saveTask(); }
      finally { savingBeforeLeave.current = false; }
    });
    return () => onSaveReady?.(undefined);
  }, [onSaveReady, saveTask]);

  return (
    <EditorForm as="fieldset" steps={[{ key: "basics", label: t("基本信息") }, { key: "contract", label: t("数据契约") }]} ref={editorRef} className="sheet-form editor-form resource-edit-form" disabled={create.isPending}>
      <EditorSection name="basics" title={t("基本信息")}><div className="form-grid">
        <Field label={t("名称")} width="long">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label={t("版本")} width="compact">
          <Input value={version} onChange={(event) => setVersion(event.target.value)} />
        </Field>
        <Field label={t("Task 类型")}>
          <LibrarySelect
            ariaLabel={t("Task 类型")}
            value={kind}
            onChange={setKind}
            options={taskKinds.map((item) => ({
              value: item,
              label: taskKindLabel(item)
            }))}
          />
        </Field>
        <Field label={t("标签")} hint={t("使用逗号分隔")} wide>
          <Input value={labels} onChange={(event) => setLabels(event.target.value)} />
        </Field>
      </div>
      </EditorSection>
      <EditorSection name="contract" title={t("数据契约")} hint={t("定义每条数据有哪些输入、输出和标准答案字段。")}>
        <ConfigurationEditor label={t("完整 Task 数据契约")} hideHeading value={advanced} onChange={setAdvanced} definition={taskContractDefinition} />
      </EditorSection>
      {error ? <InlineError>{error}</InlineError> : null}
      <div className="sheet-actions">
        <EditorSaveStatus value={[name, version, kind, labels, advanced]} pending={create.isPending} />
        {onCancel ? <Button variant="ghost" disabled={create.isPending} onClick={onCancel}>{t("取消")}</Button> : null}
        <EditorStepActions />
          <EditorFinalAction><Button
          variant="primary"
          pending={create.isPending}
          disabled={!name.trim() || !version.trim() || create.isPending || Boolean(initialTask && !dirty)}
          onClick={() => {
            if (initialTask && !dirty) return;
            try { validateEditorFields(editorRef.current); create.mutate(); }
            catch (reason) { const message = formatError(reason); setError(editorFieldHasError(editorRef.current, message) ? "" : message); }
          }}
        >
          <Plus size={15} />
          {initialTask ? t("另存 Task 修订") : t("创建 Task")}
        </Button></EditorFinalAction>
      </div>
    </EditorForm>
  );
}

function TaskEmpty({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="feature-empty">
      <div className="help-heading">
        <strong>{t("还没有 Task")}</strong>
        <HelpTooltip label={t("还没有 Task")}>{t("先定义数据契约，再从 SolutionTemplate 创建具体执行方案。")}</HelpTooltip>
      </div>
      <Button variant="primary" onClick={onCreate}>
        <Plus size={15} />
        {t("新建 Task")}
      </Button>
    </div>
  );
}

function downloadTasks(tasks: Array<Record<string, unknown> & { id: string }>) {
  const json = JSON.stringify(tasks, null, 2) + "\n";
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `tasks-${tasks.length}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function fieldCount(schema?: Record<string, unknown>) {
  const properties = schema?.properties;
  if (!properties || typeof properties !== "object" || Array.isArray(properties)) return 0;
  return Object.keys(properties).length;
}

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function serializeTaskContract(
  inputSchema: Record<string, unknown>,
  outputSchema: Record<string, unknown>,
  referenceSchema: Record<string, unknown>,
  assetSchema: Record<string, unknown>
) {
  return JSON.stringify(
    {
      input_schema: inputSchema,
      output_schema: outputSchema,
      reference_schema: referenceSchema,
      asset_schema: assetSchema
    },
    null,
    2
  );
}

function contractSchema(payload: Record<string, unknown>, field: string) {
  const value = payload[field];
  if (value === undefined) return {};
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(t("{field} 必须是 JSON 对象", { field }));
  }
  return value as Record<string, unknown>;
}

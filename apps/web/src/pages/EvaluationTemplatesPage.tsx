import { useResourceEditing } from "../useResourceEditing";
import { ResourceEditorWorkspace } from "../components/resource-editor-workspace";
import { ResourceDetailState } from "../components/resource-detail-state";
import { useTemplateDetail } from "../useResourceDetail";
import { ContentDisclosure } from "../components/content-disclosure";
import { HelpTooltip } from "../components/help-tooltip";
import {
  Badge,
  Input,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Textarea
} from "../components/shenlan-controls";
import { TemplateMetricFields, defaultCalculation } from "../components/metric-calculation-editor";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Download, Plus, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { api } from "../api";
import { DeleteResourceAction } from "../components/resource-deletion";
import { ConfigurationEditor } from "../components/configuration-editor";
import { EditorSection, EditorSaveStatus, EditorForm, EditorStepActions, EditorFinalAction } from "../components/editor-section";
import { editorDraftSnapshot } from "../editor-draft";
import { humanReviewDefinition, metricsDefinition, parameterListDefinition, pluginDefinition, schemaFieldPaths } from "../resourceConfiguration";
import { useWorkspaceData } from "../WorkspaceContext";
import { editorFieldHasError, validateEditorFields } from "../configurationEditing";
import {
  FilePicker,
  LibrarySearchField,
  LibrarySelect
} from "../components/library-controls";
import { ResourceTable } from "../components/resource-table";
import { t, useI18n } from "../i18n";
import { localizedTemplateValue } from "../labels";
import type {
  EvaluationMetricDefinition,
  EvaluationTemplate,
  TemplateParameter
} from "../types";
import {
  Button,
  EmptyState,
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
  WorkbenchSection
} from "../workbench";

const methodKinds: EvaluationTemplate["method_kind"][] = [
  "deterministic",
  "llm-judge",
  "human-review",
  "python-plugin"
];

export function EvaluationTemplatesPage({ selectedId }: { selectedId?: string }) {
  useI18n();
  const navigate = useNavigate();
  const templates = useQuery({
    queryKey: ["evaluation-templates"],
    queryFn: () => api.evaluationTemplates()
  });
  const [query, setQuery] = useState("");
  const [methodKind, setMethodKind] = useState("");
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);
  const editor = useResourceEditing(selectedId);
  const [selectedTemplate, setSelectedTemplate] = useState<EvaluationTemplate>();
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const items = useMemo(() => templates.data?.items ?? [], [templates.data]);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter((template) => {
      if (methodKind && template.method_kind !== methodKind) return false;
      if (!normalized) return true;
      return [
        template.name,
        template.id,
        template.description,
        template.method_kind,
        ...template.metrics.map((metric) => metric.name)
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [items, methodKind, query]);
  const routedTemplate = useTemplateDetail("evaluation-template", selectedId, items, api.evaluationTemplate, templates.isLoading);
  const activeTemplate = selectedTemplate && templateKey(selectedTemplate) === selectedId ? selectedTemplate : routedTemplate.data;
  const closeTemplate = () => {
    if (editor.saving) return;
    setSelectedTemplate(undefined);
    if (selectedId) void navigate({ to: "/evaluation-templates" });
  };
  const selectedTemplates = items.filter((template) =>
    selectedKeys.has(templateKey(template))
  );
  const openTemplate = (template: EvaluationTemplate) => {
    void navigate({
      to: "/evaluation-templates/$templateId",
      params: { templateId: templateKey(template) }
    });
  };

  return (
    <div className="page-stack">
      <PageHeader
        title={t("评测模板")}
        description={t(
          "比较评测方法、指标与适用范围。"
        )}
        meta={
          <HeaderCount loading={templates.isLoading}>
            {t("{count} 个模板版本", { count: items.length })}
          </HeaderCount>
        }
        actions={
          <>
            <Button variant="quiet" onClick={() => setImporting(true)}>
              <Upload size={15} />
              {t("导入模板")}
            </Button>
            <Button variant="primary" onClick={() => setAdding(true)}>
              <Plus size={15} />
              {t("添加评测模板")}
            </Button>
          </>
        }
      />

      <WorkbenchSection
        title={t("评测方法")}
        action={
          <div className="filter-row">
            <LibrarySearchField
              ariaLabel={t("搜索评测模板")}
              placeholder={t("搜索方法或指标")}
              value={query}
              onChange={setQuery}
            />
            <LibrarySelect
              ariaLabel={t("按评测方法筛选")}
              value={methodKind}
              onChange={setMethodKind}
              options={[
                { value: "", label: t("全部方法") },
                ...methodKinds.map((item) => ({
                  value: item,
                  label: methodLabel(item)
                }))
              ]}
            />
          </div>
        }
      >
        <SelectionActionBar visible={selectedTemplates.length > 0}>
            <span>{t("已选择 {count} 项", { count: selectedTemplates.length })}</span>
            <div className="selection-bar-actions">
              <Button
                variant="quiet"
                onClick={() => downloadEvaluationTemplates(selectedTemplates)}
              >
                <Download size={14} />
                {t("导出选中")}
              </Button>
              <Button variant="ghost" onClick={() => setSelectedKeys(new Set())}>
                {t("清除选择")}
              </Button>
            </div>
        </SelectionActionBar>
        {templates.isLoading ? (
          <LoadingState text={t("正在加载评测模板")} />
        ) : templates.error ? (
          <InlineError>
            {t("模板加载失败：{message}", { message: formatError(templates.error) })}
          </InlineError>
        ) : filtered.length === 0 ? (
          <EmptyState text={t("没有匹配的评测模板")} compact />
        ) : (
          <div className="resource-table-shell">
            <ResourceTable
              items={filtered}
              rowKey={templateKey}
              onOpen={openTemplate}
              selectedKeys={selectedKeys}
              onSelectedKeysChange={setSelectedKeys}
              selectAllLabel={t("选择当前页全部评测模板")}
              selectRowLabel={(template) =>
                t("选择评测模板 {name}", { name: template.name })
              }
              openRowLabel={(template) =>
                t("编辑 {name}", {
                  name: localizedTemplateValue(template.name, template.source, "未提供说明")
                })
              }
              columns={[
                {
                  id: "name",
                  header: t("名称"),
                  primary: true,
                  help: template => ({ label: localizedTemplateValue(template.name, template.source, "未提供说明"), text: localizedTemplateValue(template.description, template.source, "未提供说明") }),
                  cell: (template) => (
                    <span>
                      <span className="resource-cell-primary">
                        {localizedTemplateValue(template.name, template.source, "未提供说明")}
                      </span>

                    </span>
                  )
                },
                {
                  id: "method",
                  header: t("方法类型"),
                  cell: (template) => methodLabel(template.method_kind)
                },
                {
                  id: "reference",
                  header: t("参考数据"),
                  cell: (template) => referencePolicyLabel(template.reference_policy)
                },
                {
                  id: "metrics",
                  header: t("指标数量"),
                  align: "right",
                  cell: (template) => template.metrics.length
                },
                {
                  id: "source",
                  header: t("版本来源"),
                  cell: (template) => (
                    <Badge
                      className="template-source-badge"
                      variant={template.source === "builtin" ? "secondary" : "outline"}
                    >
                      {template.source === "builtin" ? t("内置") : t("用户")}
                    </Badge>
                  )
                },
                {
                  id: "revision",
                  header: t("版本"),
                  align: "right",
                  cell: (template) => `v${template.version}`
                }
              ]}
            />
          </div>
        )}
      </WorkbenchSection>

      <Sheet
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open) closeTemplate();
        }}
      >
        <SheetContent side="right" className="workbench-sheet" closeDisabled={editor.saving}>
          <SheetHeader><SheetTitle>{activeTemplate ? t("编辑评测模板") : t("资源详情")}</SheetTitle></SheetHeader>
          {activeTemplate ? <>
            <ResourceEditorWorkspace key={templateKey(activeTemplate)} name={localizedTemplateValue(activeTemplate.name, activeTemplate.source, "未提供说明")} version={activeTemplate.version} help={localizedTemplateValue(activeTemplate.description, activeTemplate.source, "这个模板没有提供说明。")} saving={editor.saving}
              actions={<><Button variant="quiet" onClick={() => downloadEvaluationTemplates([activeTemplate])}><Download size={15} />{t("导出 JSON")}</Button><DeleteResourceAction resource={{ kind: "evaluation-templates", id: activeTemplate.id, version: activeTemplate.version }} name={activeTemplate.name} onDeleted={closeTemplate} /></>}>
              <CreateEvaluationTemplateForm key={templateKey(activeTemplate)} initialTemplate={activeTemplate} existing={items} onCancel={closeTemplate} onPendingChange={editor.setSaving} onCreated={template => {
                if (editor.current.current !== selectedId) return;
                setSelectedTemplate(template);
                void navigate({ to: "/evaluation-templates/$templateId", params: { templateId: templateKey(template) } });
              }} />
            </ResourceEditorWorkspace>
          </> : <ResourceDetailState state={routedTemplate} onClose={closeTemplate} />}
        </SheetContent>
      </Sheet>

      <Sheet open={adding} onOpenChange={setAdding}>
        <SheetContent side="right" className="workbench-sheet">
          <SheetHeader>
            <SheetTitle help={t("模板定义评测方法、参数、参考字段要求和产出指标。")}>{t("添加 EvaluationTemplate")}</SheetTitle>
          </SheetHeader>
          <CreateEvaluationTemplateForm
            onCreated={(template) => {
              setAdding(false);
              setSelectedTemplate(template);
              void navigate({
                to: "/evaluation-templates/$templateId",
                params: { templateId: templateKey(template) }
              });
            }}
          />
        </SheetContent>
      </Sheet>
      <Sheet open={importing} onOpenChange={setImporting}>
        <SheetContent side="right" className="workbench-sheet">
          <SheetHeader>
            <SheetTitle help={t("从 JSON 文件创建模板版本。") }>{t("导入评测模板")}</SheetTitle>
          </SheetHeader>
          <ImportEvaluationTemplatesForm
            existing={items}
            onImported={(created) => {
              setImporting(false);
              const latest = created.at(-1);
              setSelectedTemplate(latest);
              if (latest) {
                void navigate({
                  to: "/evaluation-templates/$templateId",
                  params: { templateId: templateKey(latest) }
                });
              }
            }}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function EvaluationTemplateDetailPage() {
  const params = useParams({ strict: false }) as { templateId?: string };
  return <EvaluationTemplatesPage selectedId={params.templateId} />;
}

function CreateEvaluationTemplateForm({
  onCreated, initialTemplate, existing = [], onCancel, onPendingChange
}: {
  onCreated: (template: EvaluationTemplate) => void;
  initialTemplate?: EvaluationTemplate;
  existing?: EvaluationTemplate[];
  onCancel?: () => void;
  onPendingChange?: (pending: boolean) => void;
}) {
  const { tasks } = useWorkspaceData();
  const inputPaths = [...new Set(tasks.flatMap(task => schemaFieldPaths(task.input_schema)))];
  const referencePaths = [...new Set(tasks.flatMap(task => schemaFieldPaths(task.reference_schema)))];
  const queryClient = useQueryClient();
  const [id, setID] = useState(initialTemplate?.id ?? "");
  const [name, setName] = useState(initialTemplate?.name ?? "");
  const [version, setVersion] = useState(() => {
    if (!initialTemplate) return "1";
    const numeric = Number(initialTemplate.version);
    let next = /^\d+$/.test(initialTemplate.version) && Number.isSafeInteger(numeric) ? String(numeric + 1) : `${initialTemplate.version}-revision`;
    let suffix = 2;
    const suggested = next;
    while (existing.some((item) => item.id === initialTemplate.id && item.version === next)) next = `${suggested}-${suffix++}`;
    return next;
  });
  const [description, setDescription] = useState(initialTemplate?.description ?? "");
  const [methodKind, setMethodKind] =
    useState<EvaluationTemplate["method_kind"]>(initialTemplate?.method_kind ?? "deterministic");
  const [referencePolicy, setReferencePolicy] =
    useState<EvaluationTemplate["reference_policy"]>(initialTemplate?.reference_policy ?? "none");
  const editorRef = useRef<HTMLFieldSetElement>(null);
  const [metricsJSON, setMetricsJSON] = useState(JSON.stringify(initialTemplate?.metrics ?? [
    { name: "latency_ms_average", version: "1", direction: "lower", unit: "ms", scope: "aggregate", calculation: defaultCalculation() }
  ], null, 2));
  const [parametersJSON, setParametersJSON] = useState(JSON.stringify(initialTemplate?.parameters ?? [], null, 2));
  const [requiredInputJSON, setRequiredInputJSON] = useState(JSON.stringify(initialTemplate?.required_input_paths ?? [], null, 2));
  const [requiredReferenceJSON, setRequiredReferenceJSON] = useState(JSON.stringify(initialTemplate?.required_reference_paths ?? [], null, 2));
  const [pluginJSON, setPluginJSON] = useState(JSON.stringify(initialTemplate?.plugin ?? {}, null, 2));
  const [humanReviewJSON, setHumanReviewJSON] = useState(JSON.stringify(initialTemplate?.human_review ?? {}, null, 2));
  const draft = [id, name, version, description, methodKind, referencePolicy, metricsJSON, parametersJSON, requiredInputJSON, requiredReferenceJSON, pluginJSON, humanReviewJSON];
  const [initialDraftSnapshot] = useState(() => editorDraftSnapshot(draft));
  const dirty = editorDraftSnapshot(draft) !== initialDraftSnapshot;
  const [error, setError] = useState("");
  const create = useMutation({
    mutationFn: () => {
      validateEditorFields(editorRef.current);
      if (initialTemplate && !dirty) throw new Error(t("请先修改模板配置后再保存新版本。"));
      if (initialTemplate && id.trim() === initialTemplate.id && version.trim() === initialTemplate.version) throw new Error(t("请使用新的模板版本或唯一 ID。"));
      return api.createEvaluationTemplate({
        id,
        name,
        version,
        description,
        method_kind: methodKind,
        reference_policy: referencePolicy,
        metrics: parseJSONArray(metricsJSON) as EvaluationMetricDefinition[],
        parameters: parseJSONArray(parametersJSON) as TemplateParameter[],
        required_input_paths: parseJSONArray(requiredInputJSON) as string[],
        required_reference_paths: parseJSONArray(requiredReferenceJSON) as string[],
        ...(methodKind === "python-plugin" ? { plugin: parseJSONObject(pluginJSON) } : {}),
        ...(methodKind === "human-review"
          ? { human_review: parseJSONObject(humanReviewJSON) }
          : {})
      });
    },
    onMutate: () => onPendingChange?.(true),
    onSettled: () => onPendingChange?.(false),
    onSuccess: (template) => {
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["evaluation-templates"] });
      onCreated(template);
    },
    onError: (reason) => setError(formatError(reason))
  });

  return (
    <EditorForm as="fieldset" steps={[{ key: "basics", label: t("基本信息") }, { key: "metrics", label: t("指标配置") }, { key: "advanced", label: t("高级设置") }]} ref={editorRef} className="sheet-form editor-form resource-edit-form" disabled={create.isPending}>
      <EditorSection name="basics" title={t("基本信息")}><div className="form-grid">
        {!initialTemplate ? <Field label={t("唯一 ID")}>
          <Input value={id} onChange={(event) => setID(event.target.value)} />
        </Field> : null}
        <Field label={t("名称")} width="long">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label={t("版本")} width="compact">
          <Input value={version} onChange={(event) => setVersion(event.target.value)} />
        </Field>
        <Field label={t("评测方法")}>
          <LibrarySelect
            ariaLabel={t("评测方法")}
            value={methodKind}
            onChange={(nextValue) =>
              setMethodKind(nextValue as EvaluationTemplate["method_kind"])
            }
            options={[...methodKinds, ...(methodKind === "performance-cost" ? [methodKind] : [])].map((item) => ({
              value: item,
              label: methodLabel(item),
              disabled: item === "performance-cost"
            }))}
          />
        </Field>
        <Field label={t("参考数据要求")}>
          <LibrarySelect
            ariaLabel={t("参考数据要求")}
            value={referencePolicy}
            onChange={(nextValue) =>
              setReferencePolicy(nextValue as EvaluationTemplate["reference_policy"])
            }
            options={[
              { value: "none", label: t("不需要参考数据") },
              { value: "optional", label: t("参考数据可选") },
              { value: "required", label: t("必须提供参考数据") }
            ]}
          />
        </Field>
        <Field label={t("说明")} wide>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
      </div>
      {initialTemplate ? <ContentDisclosure className="business-advanced" title={<>{t("资源标识（高级）")}</>}><Field label={t("唯一 ID")} hint={t("通常保持自动生成的标识即可，关联资源请按名称选择。") }><Input value={id} onChange={event => setID(event.target.value)} /></Field></ContentDisclosure> : null}
      </EditorSection>
      <EditorSection name="metrics" title={t("指标配置")}>
      <ConfigurationEditor label={t("完整指标定义")} hideHeading hint={t("每个指标只需一条公式，字段与汇总在公式内完成；计划中可覆盖默认值。")} renderVisual={methodKind === "deterministic" || methodKind === "performance-cost" ? value => <TemplateMetricFields value={value} onChange={next => setMetricsJSON(JSON.stringify(next, null, 2))} /> : undefined} value={metricsJSON} onChange={setMetricsJSON} root="array" definition={metricsDefinition} />
      </EditorSection>
      <EditorSection name="advanced" title={t("参数与字段要求（高级）")}>
<div className="editor-advanced-body">
      <ConfigurationEditor label={t("模板参数")} hint={t("Plan 中可以覆盖的参数定义。")} value={parametersJSON} onChange={setParametersJSON} root="array" definition={parameterListDefinition} />
      <ConfigurationEditor label={t("必须存在的输入字段")} value={requiredInputJSON} onChange={setRequiredInputJSON} root="array" definition={{ item: { type: "string", fixed: true, ...(inputPaths.length ? { choices: inputPaths.map(path => ({ value: path, label: path })) } : {}) } }} />
      <ConfigurationEditor label={t("必须存在的参考字段")} value={requiredReferenceJSON} onChange={setRequiredReferenceJSON} root="array" definition={{ item: { type: "string", fixed: true, ...(referencePaths.length ? { choices: referencePaths.map(path => ({ value: path, label: path })) } : {}) } }} />
      </div>

      {methodKind === "python-plugin" ? <ConfigurationEditor label={t("指标插件")} hint={t("固定 artifact、entrypoint、依赖、runtime image 和资源限制。")} value={pluginJSON} onChange={setPluginJSON} definition={pluginDefinition} /> : null}
      {methodKind === "human-review" ? <ConfigurationEditor label={t("人工评审配置")} hint={t("定义评审模式、并行评审人数、可见性、输出 Schema 与发布映射。")} value={humanReviewJSON} onChange={setHumanReviewJSON} definition={humanReviewDefinition} /> : null}
      </EditorSection>
      {error ? <InlineError>{error}</InlineError> : null}
      <div className="sheet-actions">
        <EditorSaveStatus value={draft} dirty={dirty} pending={create.isPending} />
        {onCancel ? <Button variant="ghost" disabled={create.isPending} onClick={onCancel}>{t("取消")}</Button> : null}
        <EditorStepActions />
          <EditorFinalAction><Button
          variant="primary"
          pending={create.isPending}
          disabled={
            !id.trim() ||
            !name.trim() ||
            !version.trim() ||
            (Boolean(initialTemplate) && !dirty) ||
            create.isPending
          }
          onClick={() => {
            try { validateEditorFields(editorRef.current); create.mutate(); }
            catch (reason) { const message = formatError(reason); setError(editorFieldHasError(editorRef.current, message) ? "" : message); }
          }}
        >
          <Plus size={15} />
          {initialTemplate ? t("保存新版本") : t("保存模板")}
        </Button></EditorFinalAction>
      </div>
    </EditorForm>
  );
}

function ImportEvaluationTemplatesForm({
  existing,
  onImported
}: {
  existing: EvaluationTemplate[];
  onImported: (created: EvaluationTemplate[]) => void;
}) {
  const queryClient = useQueryClient();
  const [definitions, setDefinitions] = useState<EvaluationTemplate[]>([]);
  const [filenames, setFilenames] = useState<string[]>([]);
  const [error, setError] = useState("");
  const duplicates = definitions.filter((definition) =>
    existing.some(
      (template) =>
        template.id === definition.id && template.version === definition.version
    )
  );
  const create = useMutation({
    mutationFn: async () => {
      const created: EvaluationTemplate[] = [];
      for (const definition of definitions) {
        created.push(await api.createEvaluationTemplate(definition));
      }
      return created;
    },
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ["evaluation-templates"] });
      onImported(created);
    },
    onError: (reason) => setError(formatError(reason))
  });

  async function readFiles(selected: File[]) {
    setDefinitions([]);
    setFilenames(selected.map((file) => file.name));
    setError("");
    if (selected.length === 0) return;
    try {
      const parsed = (
        await Promise.all(selected.map(async (file) => parseEvaluationTemplateFile(await file.text())))
      ).flat();
      setDefinitions(parsed);
    } catch (reason) {
      setError(formatError(reason));
    }
  }

  return (
    <div className="sheet-form editor-form">
      <FilePicker
        label={t("模板 JSON 文件")}
        hint={t("支持 JSON 对象或数组，可选择多个文件。")}
        ariaLabel={t("模板 JSON 文件")}
        accept=".json,application/json"
        multiple
        selectedNames={filenames}
        showValue={false}
        onFilesChange={(files) => void readFiles(files)}
      />
      {filenames.length > 0 ? (
        <p className="template-manifest-note">
          {t("已选择：{names}", { names: filenames.join(", ") })}
        </p>
      ) : null}
      {definitions.length > 0 ? (
        <div className="template-import-preview">
          <strong>{t("待导入 {count} 个模板版本", { count: definitions.length })}</strong>
          {definitions.map((definition) => (
            <span key={`${definition.id}@${definition.version}`}>
              {definition.name} · {definition.id} · v{definition.version}
            </span>
          ))}
        </div>
      ) : null}
      {duplicates.length > 0 ? (
        <InlineError>
          {t("以下 ID 与版本已存在：{items}", {
            items: duplicates.map((item) => `${item.id}@${item.version}`).join(", ")
          })}
        </InlineError>
      ) : null}
      {error ? <InlineError>{error}</InlineError> : null}
      <div className="sheet-actions">

        <div className="help-heading editor-final-action"><Button
          variant="primary"
          pending={create.isPending}
          disabled={definitions.length === 0 || duplicates.length > 0 || create.isPending}
          onClick={() => create.mutate()}
        >
          <Upload size={15} />
          {t("导入 {count} 个模板", { count: definitions.length })}
        </Button><HelpTooltip label={t("保存说明")}>{t("导入不会覆盖已有版本。")}</HelpTooltip></div>
      </div>
    </div>
  );
}

function downloadEvaluationTemplates(templates: EvaluationTemplate[]) {
  const json = JSON.stringify(templates, null, 2) + "\n";
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `evaluation-templates-${templates.length}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function parseJSONArray(value: string) {
  const parsed = JSON.parse(value) as unknown;
  if (!Array.isArray(parsed)) throw new Error(t("必须是 JSON Array"));
  return parsed;
}

function templateKey(template: Pick<EvaluationTemplate, "id" | "version">) {
  return `${template.id}@${template.version}`;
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
    none: t("不需要参考数据"),
    optional: t("参考数据可选"),
    required: t("必须提供参考数据")
  }[policy];
}

function parseEvaluationTemplateFile(contents: string): EvaluationTemplate[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new Error(t("文件不是有效的 JSON"));
  }
  const values = Array.isArray(parsed) ? parsed : [parsed];
  if (values.length === 0) throw new Error(t("模板文件至少需要一个 JSON 对象"));
  return values.map((value, index) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error(`${index + 1}: ${t("模板项必须是 JSON 对象")}`);
    }
    const template = value as Partial<EvaluationTemplate>;
    if (!template.id || !template.version || !template.name || !template.method_kind) {
      throw new Error(`${index + 1}: ${t("模板 id、version、name 与 method_kind 不能为空")}`);
    }
    if (!Array.isArray(template.metrics) || template.metrics.length === 0) {
      throw new Error(`${index + 1}: ${t("模板必须声明至少一个指标")}`);
    }
    return template as EvaluationTemplate;
  });
}

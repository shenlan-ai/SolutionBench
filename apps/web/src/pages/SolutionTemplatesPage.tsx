import { ResourceEditorWorkspace } from "../components/resource-editor-workspace";
import { ResourceDetailState } from "../components/resource-detail-state";
import { useTemplateDetail } from "../useResourceDetail";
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Download, Plus, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { api } from "../api";
import { DeleteResourceAction } from "../components/resource-deletion";
import { SolutionTemplateEditor } from "../components/resource-editors";
import { TemplateParameterEditor } from "../components/template-parameter-editor";
import { ConfigurationEditor } from "../components/configuration-editor";
import { EditorSection, EditorForm, EditorStepActions, EditorFinalAction } from "../components/editor-section";
import { editorFieldHasError, validateEditorFields } from "../configurationEditing";
import { manifestDefinitionForTasks } from "../resourceConfiguration";
import { useWorkspaceData } from "../WorkspaceContext";
import { parameterEditorState, parameterEditorValues, renameManifestParameter, validateManifestParameters } from "../templateParameterEditor";
import { solutionTemplateParameters } from "../solutionInstanceName";
import { useResourceEditing } from "../useResourceEditing";
import {
  FilePicker,
  LibrarySearchField,
  LibrarySelect
} from "../components/library-controls";
import { ResourceTable } from "../components/resource-table";

import { t, useI18n } from "../i18n";
import { localizedTemplateValue } from "../labels";
import type {
  SolutionProvider,
  SolutionTemplate,
  TemplateParameter
} from "../types";
import {
  parseSolutionTemplateFiles,
  solutionTemplateDefinition,
  type SolutionTemplateDefinition
} from "../solutionTemplateFile";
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

const solutionProviders: SolutionProvider[] = ["http", "openai-compatible", "python-code"];

export function SolutionTemplatesPage({ selectedId }: { selectedId?: string }) {
  useI18n();
  const navigate = useNavigate();
  const templates = useQuery({
    queryKey: ["solution-templates"],
    queryFn: () => api.solutionTemplates()
  });
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState("");
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<SolutionTemplate>();
  const editor = useResourceEditing(selectedId);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const items = useMemo(() => templates.data?.items ?? [], [templates.data]);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter((template) => {
      if (provider && template.manifest.provider !== provider) return false;
      if (!normalized) return true;
      return [template.name, template.id, template.description, template.manifest.provider]
        .join(" ")
        .toLowerCase()
        .includes(normalized);
    });
  }, [items, provider, query]);

  const routedTemplate = useTemplateDetail("solution-template", selectedId, items, api.solutionTemplate, templates.isLoading);
  const activeTemplate = selectedTemplate && templateKey(selectedTemplate) === selectedId ? selectedTemplate : routedTemplate.data;
  const closeTemplate = () => {
    if (editor.saving) return;
    setSelectedTemplate(undefined);
    if (selectedId) void navigate({ to: "/solution-templates" });
  };
  const selectedTemplates = items.filter((template) =>
    selectedKeys.has(templateKey(template))
  );
  const openTemplate = (template: SolutionTemplate) => {
    void navigate({
      to: "/solution-templates/$templateId",
      params: { templateId: templateKey(template) }
    });
  };

  return (
    <div className="page-stack">
      <PageHeader
        title={t("Solution 模板")}
        description={t(
          "复用执行模板，比较版本与参数定义。"
        )}
        meta={
          <HeaderCount loading={templates.isLoading}>
            {t("{count} 个不可变模板版本", { count: items.length })}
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
              {t("创建模板")}
            </Button>
          </>
        }
      />

      <WorkbenchSection
        title={t("模板目录")}
        action={
          <div className="filter-row">
            <LibrarySearchField
              ariaLabel={t("搜索 Solution 模板")}
              placeholder={t("搜索模板")}
              value={query}
              onChange={setQuery}
            />
            <LibrarySelect
              ariaLabel={t("按执行方式筛选")}
              value={provider}
              onChange={setProvider}
              options={[
                { value: "", label: t("全部执行方式") },
                ...solutionProviders.map((item) => ({
                  value: item,
                  label: solutionProviderLabel(item)
                }))
              ]}
            />
          </div>
        }
      >
        <SelectionActionBar visible={selectedTemplates.length > 0}>
            <span>
              {t("已选择 {count} 项", { count: selectedTemplates.length })}
            </span>
            <div className="selection-bar-actions">
              <Button
                variant="quiet"
                onClick={() => downloadTemplates(selectedTemplates)}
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
          <LoadingState text={t("正在加载模板")} />
        ) : templates.error ? (
          <InlineError>
            {t("模板加载失败：{message}", { message: formatError(templates.error) })}
          </InlineError>
        ) : filtered.length === 0 ? (
          <EmptyState text={t("没有匹配的 Solution 模板")} compact />
        ) : (
          <div className="resource-table-shell">
            <ResourceTable
              items={filtered}
              rowKey={templateKey}
              onOpen={openTemplate}
              selectedKeys={selectedKeys}
              onSelectedKeysChange={setSelectedKeys}
              selectAllLabel={t("选择当前页全部模板")}
              selectRowLabel={(template) =>
                t("选择模板 {name}", { name: template.name })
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
                  id: "provider",
                  header: t("执行方式"),
                  cell: (template) => solutionProviderLabel(template.manifest.provider)
                },
                {
                  id: "source",
                  header: t("版本来源"),
                  mobileCell: (template) => template.source === "builtin" ? t("内置") : t("用户"),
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
                  id: "parameters",
                  header: t("参数数量"),
                  align: "right",
                  cell: (template) => solutionTemplateParameters(template.parameters).length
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
          <SheetHeader><SheetTitle>{activeTemplate ? t("编辑方案模板") : t("资源详情")}</SheetTitle></SheetHeader>
          {activeTemplate ? <>
            <ResourceEditorWorkspace key={templateKey(activeTemplate)} name={localizedTemplateValue(activeTemplate.name, activeTemplate.source, "未提供说明")} version={activeTemplate.version} help={localizedTemplateValue(activeTemplate.description, activeTemplate.source, "这个模板没有提供说明。")} saving={editor.saving}
              actions={<><Button variant="quiet" onClick={() => downloadTemplates([activeTemplate])}><Download size={15} />{t("导出 JSON")}</Button><DeleteResourceAction resource={{ kind: "solution-templates", id: activeTemplate.id, version: activeTemplate.version }} name={activeTemplate.name} onDeleted={closeTemplate} /></>}>
              <SolutionTemplateEditor key={templateKey(activeTemplate)} template={activeTemplate} templates={items} onSaving={editor.setSaving} onCancel={closeTemplate} onSaved={template => {
                if (editor.current.current !== selectedId) return;
                setSelectedTemplate(template);
                void navigate({ to: "/solution-templates/$templateId", params: { templateId: templateKey(template) } });
              }} />
            </ResourceEditorWorkspace>
          </> : <ResourceDetailState state={routedTemplate} onClose={closeTemplate} />}
        </SheetContent>
      </Sheet>

      <Sheet open={adding} onOpenChange={setAdding}>
        <SheetContent side="right" className="workbench-sheet">
          <SheetHeader>
            <SheetTitle help={t("模板保存 HTTP、OpenAI-compatible 或 Python-code 的内部执行配置。")}>{t("添加 Solution 模板")}</SheetTitle>
          </SheetHeader>
          <CreateSolutionTemplateForm
            onCreated={(template) => {
              setAdding(false);
              setSelectedTemplate(template);
              void navigate({
                to: "/solution-templates/$templateId",
                params: { templateId: templateKey(template) }
              });
            }}
          />
        </SheetContent>
      </Sheet>
      <Sheet open={importing} onOpenChange={setImporting}>
        <SheetContent side="right" className="workbench-sheet">
          <SheetHeader>
            <SheetTitle help={t("从 JSON 文件创建模板版本。") }>{t("导入 Solution 模板")}</SheetTitle>
          </SheetHeader>
          <ImportSolutionTemplateForm
            existing={items}
            onImported={(created) => {
              setImporting(false);
              const latest = created.at(-1);
              setSelectedTemplate(latest);
              if (latest) {
                void navigate({
                  to: "/solution-templates/$templateId",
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

export function SolutionTemplateDetailPage() {
  const params = useParams({ strict: false }) as { templateId?: string };
  return <SolutionTemplatesPage selectedId={params.templateId} />;
}

function downloadTemplates(templates: SolutionTemplate[]) {
  const payload =
    templates.length === 1
      ? solutionTemplateDefinition(templates[0])
      : templates.map(solutionTemplateDefinition);
  const json = JSON.stringify(payload, null, 2) + "\n";
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const safeName =
    templates.length === 1
      ? `${templates[0].id}-${templates[0].version}`.replace(/[^a-zA-Z0-9._-]/g, "-")
      : `solution-templates-${templates.length}`;
  anchor.href = url;
  anchor.download = `${safeName || "solution-template"}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function ImportSolutionTemplateForm({
  existing,
  onImported
}: {
  existing: SolutionTemplate[];
  onImported: (templates: SolutionTemplate[]) => void;
}) {
  const queryClient = useQueryClient();
  const [filenames, setFilenames] = useState<string[]>([]);
  const [definitions, setDefinitions] = useState<SolutionTemplateDefinition[]>([]);
  const [error, setError] = useState("");
  const duplicates = definitions.filter((definition) =>
    existing.some(
      (template) =>
        template.id === definition.id && template.version === definition.version
    )
  );
  const create = useMutation({
    mutationFn: async () => {
      if (definitions.length === 0) {
        throw new Error(t("请先选择有效的 JSON 模板文件"));
      }
      const created: SolutionTemplate[] = [];
      for (const definition of definitions) {
        created.push(await api.createSolutionTemplate(definition));
      }
      return created;
    },
    onSuccess: async (created) => {
      setError("");
      await queryClient.invalidateQueries({ queryKey: ["solution-templates"] });
      onImported(created);
    },
    onError: (reason) => setError(formatError(reason))
  });

  async function readFiles(selected: File[]) {
    setDefinitions([]);
    setError("");
    setFilenames(selected.map((file) => file.name));
    if (selected.length === 0) return;
    if (selected.some((file) => !file.name.toLowerCase().endsWith(".json"))) {
      setError(t("请选择 .json 模板文件"));
      return;
    }
    if (selected.some((file) => file.size > 1024 * 1024)) {
      setError(t("单个模板文件不能超过 1 MiB"));
      return;
    }
    try {
      const parsed = (
        await Promise.all(selected.map(async (file) => parseSolutionTemplateFiles(await file.text())))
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
          disabled={
            definitions.length === 0 ||
            duplicates.length > 0 ||
            create.isPending
          }
          onClick={() => create.mutate()}
        >
          <Upload size={15} />
          {t("导入 {count} 个模板", { count: definitions.length })}
        </Button><HelpTooltip label={t("保存说明")}>{t("导入不会覆盖已有版本。")}</HelpTooltip></div>
      </div>
    </div>
  );
}

function CreateSolutionTemplateForm({
  onCreated
}: {
  onCreated: (template: SolutionTemplate) => void;
}) {
  const { tasks } = useWorkspaceData();
  const queryClient = useQueryClient();
  const editorRef = useRef<HTMLDivElement>(null);
  const [id, setID] = useState("");
  const [name, setName] = useState("");
  const [version, setVersion] = useState("1");
  const [provider, setProvider] = useState<SolutionProvider>("http");
  const [description, setDescription] = useState("");
  const [parameters, setParameters] = useState(() => parameterEditorState(defaultTemplateParameters("http")));
  const [manifestJSON, setManifestJSON] = useState(
    JSON.stringify(defaultTemplateManifest("http"), null, 2)
  );
  const [error, setError] = useState("");
  const create = useMutation({
    mutationFn: () => {
      const values = parameterEditorValues(parameters);
      const manifest = { ...parseJSONObject(manifestJSON), name: "{{name}}", provider };
      validateManifestParameters(manifest, values);
      return api.createSolutionTemplate({
        id,
        name,
        version,
        description,
        parameters: solutionTemplateParameters(values),
        manifest
      });
    },
    onSuccess: async (template) => {
      setError("");
      await queryClient.invalidateQueries({ queryKey: ["solution-templates"] });
      onCreated(template);
    },
    onError: (reason) => setError(formatError(reason))
  });

  return (
    <EditorForm steps={[{ key: "basics", label: t("基本信息") }, { key: "parameters", label: t("模板参数") }, { key: "advanced", label: t("高级设置") }]} disabled={create.isPending} className="sheet-form editor-form" ref={editorRef}>
      <EditorSection name="basics" title={t("基本信息")}><div className="form-grid">
        <Field label={t("唯一 ID")}>
          <Input value={id} onChange={(event) => setID(event.target.value)} />
        </Field>
        <Field label={t("名称")} width="long">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label={t("版本")} width="compact">
          <Input value={version} onChange={(event) => setVersion(event.target.value)} />
        </Field>
        <Field label={t("执行方式")}>
          <LibrarySelect
            ariaLabel={t("执行方式")}
            value={provider}
            onChange={(nextValue) => {
              const nextProvider = nextValue as SolutionProvider;
              setProvider(nextProvider);
              setParameters(parameterEditorState(defaultTemplateParameters(nextProvider)));
              setManifestJSON(
                JSON.stringify(defaultTemplateManifest(nextProvider), null, 2)
              );
            }}
            options={solutionProviders.map((item) => ({
              value: item,
              label: solutionProviderLabel(item)
            }))}
          />
        </Field>
        <Field label={t("说明")} wide>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
      </div>
      </EditorSection>
      <EditorSection name="parameters" title={t("模板参数")} hint={t("定义创建方案时需要填写的内容。")}><TemplateParameterEditor value={parameters} onChange={setParameters} onRename={(from, to) => setManifestJSON(renameManifestParameter(manifestJSON, from, to))} /></EditorSection>
      <EditorSection name="advanced" title={t("执行定义（高级）")}>

      <ConfigurationEditor
        label={t("模板 Manifest")}
        hint={t("默认示例符合当前 Solution Manifest 格式；Secret 只能引用 secret://。")}
        value={manifestJSON}
        onChange={setManifestJSON}
        definition={manifestDefinitionForTasks(tasks)}
      />

</EditorSection>
      {error ? <InlineError>{error}</InlineError> : null}
      <div className="sheet-actions">

        <EditorStepActions />
          <EditorFinalAction><Button
          variant="primary"
          pending={create.isPending}
          disabled={!id.trim() || !name.trim() || create.isPending}
          onClick={() => {
            try { validateEditorFields(editorRef.current); create.mutate(); }
            catch (reason) { const message = formatError(reason); setError(editorFieldHasError(editorRef.current, message) ? "" : message); }
          }}
        >
          <Plus size={15} />
          {t("保存模板")}
        </Button><HelpTooltip label={t("保存说明")}>{t("发布后同 ID 与 version 不可覆盖。")}</HelpTooltip></EditorFinalAction>
      </div>
    </EditorForm>
  );
}

function defaultTemplateParameters(provider: SolutionProvider): TemplateParameter[] {
  if (provider === "http") {
    return [{ name: "url", type: "string", description: "HTTP endpoint URL", required: true }];
  }
  if (provider === "openai-compatible") {
    return [
      { name: "base_url", type: "string", description: "API base URL", required: true },
      { name: "model", type: "string", description: "Model identifier", required: true }
    ];
  }
  return [{ name: "code", type: "string", description: "Python entrypoint source", required: true }];
}

function defaultTemplateManifest(provider: SolutionProvider) {
  const manifest = {
    api_version: "solutionbench/v1",
    kind: "Solution",
    name: "{{name}}",
    version: "1",
    provider,
    task: { id: "placeholder", version: "1" },
    mapping: {
      version: "solutionbench/mapping/v1",
      input: { input: "case.input" },
      output: {
        output:
          provider === "openai-compatible" ? "$.choices[0].message.content" : "output"
      }
    }
  };
  if (provider === "http") {
    return {
      ...manifest,
      config: {
        url: "{{url}}",
        method: "POST",
        request: { encoding: "json" },
        response: { encoding: "json" }
      }
    };
  }
  if (provider === "openai-compatible") {
    return { ...manifest, config: { base_url: "{{base_url}}", model: "{{model}}" } };
  }
  return {
    ...manifest,
    code: "{{code}}",
    runtime: { timeout_seconds: 60, memory_mb: 512, cpus: 1 }
  };
}

function solutionProviderLabel(provider: SolutionProvider) {
  return {
    http: t("HTTP 执行"),
    "openai-compatible": t("OpenAI compatible"),
    "python-code": t("Python 执行")
  }[provider];
}

function templateKey(template: Pick<SolutionTemplate, "id" | "version">) {
  return `${template.id}@${template.version}`;
}


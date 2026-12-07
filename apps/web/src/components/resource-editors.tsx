import { ContentSection } from "./content-section";
import { ContentDisclosure } from "./content-disclosure";
import { HelpTooltip } from "./help-tooltip";
import { Input, Textarea } from "./shenlan-controls";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { t } from "../i18n";
import type { BenchmarkPlan, Dataset, Solution, SolutionTemplate, Task } from "../types";
import { Button, Field, InlineError, formatError, parseJSONObject } from "../ui";
import { ParameterFields } from "../workbench";
import { editorFieldHasError, validateEditorFields } from "../configurationEditing";
import { datasetMetadataDefinition, manifestDefinitionForTasks } from "../resourceConfiguration";
import { useWorkspaceData } from "../WorkspaceContext";
import { ConfigurationEditor, StructuredValueEditor } from "./configuration-editor";
import { LibrarySelect } from "./library-controls";
import { SolutionInstanceNameField } from "./solution-instance-name";
import { initialSolutionParameters, solutionTemplateParameters, validateInstanceName } from "../solutionInstanceName";
import { parameterEditorState, parameterEditorValues, renameManifestParameter, validateManifestParameters, nextSolutionTemplateVersion } from "../templateParameterEditor";
import { TemplateParameterEditor } from "./template-parameter-editor";
import { PlanConfigurationFields } from "./plan-configuration-fields";
import { usePlanEditorCatalog } from "../usePlanEditorCatalog";
import { planReferenceIssues } from "../planEditing";
import { completePlanSectionDraft, createPlanSectionDraft, planEditorSections, planSectionValues, PlanSectionError, updatePlanSectionDraft, validatePlanSection, type PlanEditorSection } from "../planEditorSections";
import { EditorOutline, EditorSection, EditorSaveStatus, EditorStageProvider, type EditorStep } from "./editor-section";
import { editorDraftSnapshot } from "../editor-draft";

type EditorProps<T> = { onSaved: (resource: T) => void; onCancel: () => void; onSaving: (saving: boolean) => void };

function SaveForm<T>({ children, save, onSaved, onCancel, onSaving, label, hint, draft, steps = [], wizard: providedWizard }: EditorProps<T> & {
  children: ReactNode; save: () => Promise<T>; label: string; hint: string; draft: unknown; steps?: EditorStep[];
  wizard?: { currentStep: string; onStepChange: (key: string) => void };
}) {
  const [pending, setPending] = useState(false);
  const snapshot = editorDraftSnapshot(draft);
  const [savedSnapshot, setSavedSnapshot] = useState(snapshot);
  const dirty = snapshot !== savedSnapshot;
  const [error, setError] = useState("");
  const [localStep, setLocalStep] = useState(steps[0]?.key ?? "");
  const wizard = useMemo(() => providedWizard ?? (steps.length > 1 ? { currentStep: localStep, onStepChange: setLocalStep } : undefined), [providedWizard, steps.length, localStep]);
  const queryClient = useQueryClient();
  const mounted = useRef(true);
  const saving = useRef(false);
  const form = useRef<HTMLDivElement>(null);
  const lastStep = useRef(wizard?.currentStep);
  const currentIndex = Math.max(0, steps.findIndex(step => step.key === wizard?.currentStep));
  const finalStep = !wizard || currentIndex === steps.length - 1;
  useEffect(() => {
    const element = form.current;
    const reveal = (event: Event) => {
      const key = (event as CustomEvent<string>).detail;
      if (steps.some(step => step.key === key)) wizard?.onStepChange(key);
    };
    element?.addEventListener("editor:reveal-section", reveal);
    return () => element?.removeEventListener("editor:reveal-section", reveal);
  }, [steps, wizard]);
  useEffect(() => {
    if (lastStep.current === wizard?.currentStep) return;
    lastStep.current = wizard?.currentStep;
    const frame = requestAnimationFrame(() => {
      const root = form.current?.closest<HTMLElement>('[data-slot="sheet-scroll"]');
      if (root) root.scrollTop = 0;
      if (form.current?.contains(document.activeElement) && document.activeElement?.closest(".configuration-mode-options")) return;
      const section = form.current?.querySelector<HTMLElement>(`[data-editor-section="${wizard?.currentStep}"]`);
      const invalid = section?.querySelector<HTMLInputElement>("input:invalid, textarea:invalid");
      if (invalid) { invalid.focus({ preventScroll: true }); invalid.reportValidity(); return; }
      const heading = Array.from(section?.querySelectorAll<HTMLElement>("h3") ?? []).find(element => !element.closest("[hidden], .sr-only"));
      (heading ?? section?.querySelector<HTMLElement>("textarea.code-editor, .code-editor textarea"))?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [wizard?.currentStep]);
  function changeStep(key: string) {
    if (!wizard || pending || !steps.some(step => step.key === key)) return;
    try {
      validateEditorFields(form.current?.querySelector<HTMLElement>(`[data-editor-section="${wizard.currentStep}"]`) ?? null);
      setError(""); wizard.onStepChange(key);
    } catch (reason) { const message = formatError(reason); setError(editorFieldHasError(form.current, message) ? "" : message); }
  }
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  async function submit() {
    if (saving.current || !dirty) return;
    saving.current = true;
    setPending(true); onSaving(true); setError("");
    try {
      const resource = await save();
      await queryClient.invalidateQueries();
      if (mounted.current) { setSavedSnapshot(snapshot); setPending(false); onSaving(false); onSaved(resource); }
    } catch (reason) {
      if (mounted.current) setError(formatError(reason));
    } finally {
      saving.current = false;
      if (mounted.current) { setPending(false); onSaving(false); }
    }
  }
  function submitForm() {
    if (pending || (finalStep && !dirty)) return;
    if (!finalStep) {
      changeStep(steps[currentIndex + 1].key);
      return;
    }
    try {
      validateEditorFields(form.current);
      void submit();
    } catch (reason) {
      const message = formatError(reason);
      setError(editorFieldHasError(form.current, message) ? "" : message);
    }
  }
  return <EditorStageProvider steps={steps} currentStep={wizard?.currentStep ?? steps[0]?.key ?? "basics"} changeStep={changeStep} disabled={pending}><div ref={form} className={`sheet-form editor-form${wizard ? " plan-step-editor" : ""}`} data-editor-submit-container onKeyDown={event => {
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.key !== "Enter") return;
    if (!(event.target instanceof HTMLInputElement) || event.target.closest("form")) return;
    event.preventDefault();
    submitForm();
  }}>
    <EditorOutline steps={steps} currentStep={wizard?.currentStep} onStepChange={wizard ? changeStep : undefined} disabled={pending} />
    <fieldset disabled={pending} className="resource-edit-fields">{children}</fieldset>
    {error ? <InlineError>{error}</InlineError> : null}
    <div className="sheet-actions">
      <Button type="button" variant="quiet" disabled={pending} onClick={onCancel}>{t("取消")}</Button>
      {wizard ? <div className="editor-step-status"><span aria-live="polite">{t("第 {current} 步，共 {total} 步", { current: currentIndex + 1, total: steps.length })}</span><EditorSaveStatus value={draft} pending={pending} dirty={dirty} /></div> : <EditorSaveStatus value={draft} pending={pending} dirty={dirty} />}
      {wizard ? <div className="editor-step-actions">
        <Button type="button" variant="quiet" disabled={pending || currentIndex === 0} onClick={() => changeStep(steps[currentIndex - 1].key)}>{t("上一步")}</Button>
        <div className="help-heading"><Button type="button" variant="primary" pending={finalStep && pending} disabled={pending || (finalStep && !dirty)} onClick={submitForm}>{finalStep ? label : t("下一步")}</Button>{finalStep ? <HelpTooltip label={label}>{hint}</HelpTooltip> : null}</div>
      </div> : <div className="help-heading"><Button type="button" variant="primary" pending={pending} disabled={pending || !dirty} onClick={submitForm}>{label}</Button><HelpTooltip label={label}>{hint}</HelpTooltip></div>}
    </div>
  </div></EditorStageProvider>;
}

export function DatasetEditor({ dataset, ...props }: EditorProps<Dataset> & { dataset: Dataset }) {
  const [configuration, setConfiguration] = useState(() => JSON.stringify({ name: dataset.name, description: dataset.description }, null, 2));
  return <SaveForm {...props} draft={configuration} label={t("保存数据集")} hint={t("只更新名称与说明；修改数据内容请导入新版本。")} save={() => {
    const config = parseJSONObject(configuration);
    if (typeof config.name !== "string" || !config.name.trim()) throw new Error(t("名称不能为空"));
    if (typeof config.description !== "string" || Object.keys(config).some(key => !["name", "description"].includes(key))) throw new Error(t("数据集仅支持编辑名称与说明。"));
    return api.updateDataset(dataset.id, { name: config.name, description: config.description });
  }}>
    <EditorSection name="basics" title={t("数据集信息")} hint={t("数据内容与版本在导入时管理。")}>
    <ConfigurationEditor label={t("数据集信息")} hideHeading value={configuration} onChange={setConfiguration} definition={datasetMetadataDefinition} renderVisual={value =>
      typeof value.name === "string" && typeof value.description === "string" && Object.keys(value).every(key => ["name", "description"].includes(key))
        ? <div className="form-grid">
          <Field label={t("名称")} width="long"><Input value={value.name} onChange={event => setConfiguration(JSON.stringify({ ...value, name: event.target.value }, null, 2))} /></Field>
          <Field label={t("说明")} wide><Textarea value={value.description} onChange={event => setConfiguration(JSON.stringify({ ...value, description: event.target.value }, null, 2))} /></Field>
        </div>
        : <StructuredValueEditor value={value} definition={datasetMetadataDefinition} path={t("数据集信息")} onChange={next => setConfiguration(JSON.stringify(next, null, 2))} />
    } />
    </EditorSection>
  </SaveForm>;
}

export function SolutionTemplateEditor({ template, templates, ...props }: EditorProps<SolutionTemplate> & { template: SolutionTemplate; templates: SolutionTemplate[] }) {
  const { tasks } = useWorkspaceData({ tasks: true });
  const [id, setID] = useState(template.id);
  const [name, setName] = useState(template.name);
  const [version, setVersion] = useState(() => nextSolutionTemplateVersion(template.version, templates.filter((item) => item.id === template.id).map((item) => item.version)));
  const [description, setDescription] = useState(template.description);
  const [parameters, setParameters] = useState(() => parameterEditorState(template.parameters));
  const [manifest, setManifest] = useState(JSON.stringify({ ...template.manifest, name: "{{name}}" }, null, 2));
  return <SaveForm {...props} draft={[id, name, version, description, parameters, manifest]} label={t("另存模板版本")} hint={t("保存新模板版本，已有方案和计划保持原版本。")} steps={[{ key: "basics", label: t("基本信息") }, { key: "parameters", label: t("模板参数") }, { key: "advanced", label: t("高级设置") }]} save={() => {
    if (templates.some((item) => item.id === id && item.version === version)) throw new Error(t("该 ID 和版本已存在，请使用新版本。"));
    const parsed = parameterEditorValues(parameters);
    const definition = { ...parseJSONObject(manifest), name: "{{name}}" };
    validateManifestParameters(definition, parsed);
    return api.createSolutionTemplate({ id, name, version, description, parameters: solutionTemplateParameters(parsed), manifest: definition });
  }}>
    <EditorSection name="basics" title={t("基本信息")}><div className="form-grid">
      <Field label={t("名称")} width="long"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label={t("版本")} width="compact"><Input value={version} onChange={(e) => setVersion(e.target.value)} /></Field>
      <Field label={t("说明")} wide><Textarea value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
    </div>
    <ContentDisclosure className="business-advanced" title={<>{t("资源标识（高级）")}</>}><Field label={t("唯一 ID")} hint={t("通常保持自动生成的标识即可，关联资源请按名称选择。") }><Input value={id} onChange={event => setID(event.target.value)} /></Field></ContentDisclosure>
    </EditorSection>
    <EditorSection name="parameters" title={t("模板参数")} hint={t("定义创建方案时需要填写的内容。")}><TemplateParameterEditor value={parameters} onChange={setParameters} onRename={(from, to) => setManifest(renameManifestParameter(manifest, from, to))} /></EditorSection>
    <EditorSection name="advanced" title={t("执行定义（高级）")}>
<ConfigurationEditor label={t("模板 Manifest")} value={manifest} onChange={setManifest} definition={manifestDefinitionForTasks(tasks)} />
</EditorSection>
  </SaveForm>;
}

export function SolutionEditor({ solution, templates, tasks, ...props }: EditorProps<Solution> & { solution: Solution; templates: SolutionTemplate[]; tasks: Task[] }) {
  const [templateKey, setTemplateKey] = useState(`${solution.solution_template_id}@${solution.solution_template_version}`);
  const [taskID, setTaskID] = useState(solution.task_id);
  const [parameters, setParameters] = useState(JSON.stringify(initialSolutionParameters(solution.resolved_parameters, solution.name), null, 2));
  const [modeError, setModeError] = useState("");
  const template = templates.find((item) => `${item.id}@${item.version}` === templateKey);
  let values: Record<string, unknown> = {};
  try { values = parseJSONObject(parameters); } catch { /* Retain invalid JSON until corrected. */ }
  return <SaveForm {...props} draft={[templateKey, taskID, parameters]} label={t("另存方案修订")} hint={t("从模板重新实例化完整参数；新方案不会自动替换已有计划。")} steps={[{ key: "basics", label: t("基本信息") }, { key: "parameters", label: t("方案参数") }]} save={() => {
    if (!solution.resolved_parameters) throw new Error(t("该实例缺少参数快照，请从来源模板重新创建方案。"));
    const task = tasks.find((item) => item.id === taskID);
    if (!template || !task) throw new Error(t("请选择可用的模板和任务版本"));
    const values = parseJSONObject(parameters);
    validateInstanceName(values);
    return api.instantiateSolution(template.id, { task_id: task.id, task_version: task.version, parameters: values }, template.version);
  }}>
    <EditorSection name="basics" title={t("基本信息")}><SolutionInstanceNameField value={values.name} onChange={(name) => {
      try { setParameters(JSON.stringify({ ...parseJSONObject(parameters), name }, null, 2)); setModeError(""); }
      catch (reason) { setModeError(formatError(reason)); }
    }} />
    <div className="form-grid">
    <Field label={t("SolutionTemplate")}><LibrarySelect ariaLabel={t("SolutionTemplate")} value={templateKey} onChange={setTemplateKey} options={templates.map((item) => ({ value: `${item.id}@${item.version}`, label: `${item.name} · v${item.version}` }))} /></Field>
    <Field label={t("Task")}><LibrarySelect ariaLabel={t("Task")} value={taskID} onChange={setTaskID} options={tasks.map((item) => ({ value: item.id, label: `${item.name} · v${item.version}` }))} /></Field>
    </div></EditorSection>
    {modeError ? <InlineError>{modeError}</InlineError> : null}
    <EditorSection name="parameters" title={t("方案参数")}>
    <ConfigurationEditor label={t("完整方案参数 JSON")} hint={t("Secret 只能使用 secret:// 引用。")} value={parameters} onChange={setParameters} renderVisual={parsed => {
      const definitions = solutionTemplateParameters(template?.parameters).filter(parameter => parameter.name !== "name");
      const extras = Object.fromEntries(Object.entries(parsed).filter(([key]) => key !== "name" && !definitions.some(parameter => parameter.name === key)));
      return <>
        <ParameterFields outputSchema={tasks.find(task => task.id === taskID)?.output_schema} parameters={definitions} values={parsed} onChange={next => setParameters(JSON.stringify(next, null, 2))} structured />
        {Object.keys(extras).length ? <ContentSection className="business-advanced configuration-extra" title={<>{t("扩展参数")}</>}><StructuredValueEditor value={extras} path={t("扩展参数")} onChange={next => {
          const known = Object.fromEntries(Object.entries(parsed).filter(([key]) => !Object.hasOwn(extras, key)));
          setParameters(JSON.stringify({ ...known, ...next as Record<string, unknown> }, null, 2));
        }} /></ContentSection> : null}
      </>;
    }} /></EditorSection>
  </SaveForm>;
}

function planRevisionDraft(plan: BenchmarkPlan) {
  return { task_id: plan.task_id, task_version: plan.task_version, dataset_version_id: plan.dataset_version_id,
    ...(plan.solution_revisions?.length ? { solution_revisions: plan.solution_revisions, evaluation_bindings: plan.evaluation_bindings ?? [] }
      : { candidate_solution_ids: plan.candidate_solution_ids, metric_policy: plan.metric_policy, review_policy: plan.review_policy, gate_policy: plan.gate_policy, judge_policy: plan.judge_policy }),
    repetitions: plan.repetitions, random_seed: plan.random_seed,
    slices: plan.slices ?? [], execution_policy: plan.execution_policy, decision_policy: plan.decision_policy };
}

export function PlanEditor({ plan, ...props }: EditorProps<BenchmarkPlan> & { plan: BenchmarkPlan }) {
  const [editor, setEditor] = useState(() => createPlanSectionDraft({ name: plan.name, version: `${plan.version}-revision`, ...planRevisionDraft(plan) }));
  const [configurationMode, setConfigurationMode] = useState("visual");
  const [step, setStep] = useState<PlanEditorSection>("basics");
  const draft = Object.fromEntries(Object.entries(editor.values).filter(([key]) => key !== "name" && key !== "version"));
  const { catalog, setDatasetDraft } = usePlanEditorCatalog(draft);
  const steps = planEditorSections.map(item => ({ ...item, label: t(item.label) }));
  const label = steps.find(item => item.key === step)!.label;
  const changeSection = (section: PlanEditorSection, values: Record<string, unknown>) => setEditor(current => updatePlanSectionDraft(current, section, JSON.stringify(values, null, 2)));
  const changeBasics = (patch: Record<string, unknown>) => setEditor(current => updatePlanSectionDraft(current, "basics", JSON.stringify({ ...planSectionValues(current.values, "basics"), ...patch }, null, 2)));
  return <SaveForm {...props} draft={editor.text} label={t("另存计划修订")} hint={t("保存新的不可变计划，原计划和运行记录不变；不会自动执行。")} steps={steps} wizard={{ currentStep: step, onStepChange: key => setStep(key as PlanEditorSection) }} save={() => {
    let values: Record<string, unknown>;
    try { values = completePlanSectionDraft(editor); }
    catch (reason) { if (reason instanceof PlanSectionError) setStep(reason.section); throw reason; }
    const { name = "", version = "", ...config } = values as { name?: string; version?: string; [key: string]: unknown };
    if (!name.trim()) { setStep("basics"); throw new Error(t("名称不能为空")); }
    if (!version.trim()) { setStep("basics"); throw new Error(t("版本不能为空")); }
    const referenceIssues = planReferenceIssues(config, catalog);
    if (referenceIssues.length) { setStep(referenceIssues[0].section as PlanEditorSection); throw new Error(referenceIssues[0].message); }
    const allowed = new Set(Object.keys(planRevisionDraft(plan)));
    if (Object.keys(config).some((key) => !allowed.has(key))) throw new Error(t("请只编辑计划配置，不要添加只读元数据。"));
    return api.createPlan({ ...config, name, version });
  }}>
    <EditorSection name={step} title={label} hideHeading>
      <ConfigurationEditor label={label} hideHeading mode={configurationMode} onModeChange={setConfigurationMode}
        value={editor.text[step]} onChange={text => setEditor(current => updatePlanSectionDraft(current, step, text))}
        validateValue={value => validatePlanSection(step, value as Record<string, unknown>)}
        renderVisual={() => <>
          <div hidden={step !== "basics"} className="editor-section"><h3 tabIndex={-1}>{t("基本信息")}</h3><div className="form-grid">
            <Field label={t("名称")} width="long"><Input value={String(editor.values.name ?? "")} onChange={event => changeBasics({ name: event.target.value })} /></Field>
            <Field label={t("版本")} width="compact"><Input value={String(editor.values.version ?? "")} onChange={event => changeBasics({ version: event.target.value })} /></Field>
          </div></div>
          <div hidden={step === "basics"}><PlanConfigurationFields activeSection={step} value={draft} onChange={next => changeSection(step, planSectionValues(next, step))} catalog={catalog} onDatasetChange={setDatasetDraft} /></div>
        </>} />
    </EditorSection>
  </SaveForm>;
}

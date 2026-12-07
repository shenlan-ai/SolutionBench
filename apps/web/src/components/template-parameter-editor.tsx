import { ContentDisclosure } from "./content-disclosure";
import { Checkbox, Textarea } from "./shenlan-controls";
import { SlNumberField } from "@shenlan/ui";
import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { t } from "../i18n";
import { Button, Field, InlineError, formatError } from "../ui";
import { AdvancedJSON } from "../workbench";
import { parameterDraft, parameterTypes, toggleParameterMode, type ParameterDraft, type ParameterEditorState } from "../templateParameterEditor";
import { LibrarySelect } from "./library-controls";
import { SolutionInstanceNameDefinition } from "./solution-instance-name";
import { ConfigurationEditor } from "./configuration-editor";
import { validateEditorFields } from "../configurationEditing";
import { InlineFieldName } from "./editable-field-list";
import { ListAddButton, ListDragHandle, useListReorder } from "./editable-list-controls";

export function TemplateParameterEditor({ value, onChange, onRename }: {
  value: ParameterEditorState;
  onChange: (value: ParameterEditorState) => void;
  onRename: (from: string, to: string) => void;
}) {
  const [error, setError] = useState("");
  const container = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [draftKey, setDraftKey] = useState<string | null>(null);
  const dropIndex = useListReorder(list, reorder);
  function update(row: ParameterDraft, patch: Partial<ParameterDraft>) {
    onChange({ ...value, rows: value.rows.map(item => item.key === row.key ? { ...item, ...patch } : item) });
  }
  function flag(row: ParameterDraft, key: "required" | "advanced" | "hasDefault", label: string) {
    return <Checkbox className="parameter-editor-flag" aria-label={label} checked={row[key]} onCheckedChange={checked => update(row, { [key]: checked })}>
      <span>{label}</span>
    </Checkbox>;
  }
  function uniqueParameterName() {
    const exists = (name: string) => name === "name" || value.rows.some(row => row.name === name);
    if (!exists("parameter")) return "parameter";
    for (let index = 2; ; index += 1) {
      const name = `parameter_${index}`;
      if (!exists(name)) return name;
    }
  }
  function reorder(from: number, to: number) {
    const rows = [...value.rows];
    const [row] = rows.splice(from, 1);
    rows.splice(to, 0, row);
    onChange({ ...value, rows });
  }
  function addParameter() {
    const name = uniqueParameterName();
    const row = parameterDraft({ name, description: "", type: "string", required: false });
    setDraftKey(row.key);
    onChange({ ...value, rows: [...value.rows, row] });
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      list.current
        ?.querySelector<HTMLElement>(`[data-key="${row.key}"] input`)
        ?.focus({ preventScroll: true });
    }));
  }
  return <section ref={container} className="template-parameter-editor" aria-label={t("模板参数编辑器")}>
    <SolutionInstanceNameDefinition />
    <div className="configuration-workspace">
    <div className="configuration-mode-bar"><div className="configuration-mode-row">
      <Button type="button" variant="quiet" onClick={() => {
        try { validateEditorFields(container.current); onChange(toggleParameterMode(value)); setError(""); }
        catch (reason) { setError(formatError(reason)); }
      }}>{value.jsonMode ? t("使用参数表单") : t("编辑参数 JSON")}</Button>
    </div></div>
    <div className="configuration-panel">
    {error ? <InlineError>{error}</InlineError> : null}
    {value.jsonMode ? <AdvancedJSON label={t("其他参数 Schema")} hint={t("name 为系统字段；这里只编辑其他参数。无效 JSON 会保留草稿。")}
      value={value.json} onChange={json => { onChange({ ...value, json }); setError(""); }} /> : <>
      <div ref={list} className="parameter-editor-list parameter-form-list" data-configuration-item-count={value.rows.length} data-reorder-root role="group" aria-label={t("参数定义")}>
        {value.rows.map((row, index) => <ContentDisclosure
          key={row.key}
          className={["parameter-definition-editor", "parameter-form-item", "editor-config-bubble", "parameter-bubble", dropIndex === index ? "field-list-drop-target" : ""].filter(Boolean).join(" ")}
          data-key={row.key}
          data-list-reorder-index={index}
          headingLevel={4}
          defaultOpen
          validate={false}
          triggerMode="icon"
          expandLabel={t("展开 {name}", { name: row.name })}
          collapseLabel={t("收起 {name}", { name: row.name })}
          leadingActions={<ListDragHandle index={index} label={t("拖动调整 {name}", { name: row.name })} />}
          title={<InlineFieldName value={row.name} label={t("参数名称")} hideLabel draft={row.key === draftKey} validate={name => name === "name" || value.rows.some(item => item.key !== row.key && item.name === name) ? t("字段名不能为空、重复或使用内置保留名称。") : ""} onCommit={next => {
            let referenceName = row.referenceName;
            try { onRename(referenceName, next); referenceName = next; setError(""); }
            catch { setError(t("Manifest JSON 无效，请修正后检查参数引用。")); }
            setDraftKey(current => current === row.key ? null : current);
            update(row, { name: next, referenceName });
          }} />}
          actions={<Button type="button" variant="ghost" size="md" className="field-list-remove" aria-label={t("删除参数")} title={t("删除参数")} onClick={() => onChange({ ...value, rows: value.rows.filter(item => item.key !== row.key) })} iconStart={<Trash2 size={14} aria-hidden="true" />} />}
        >
          <div className="parameter-editor-body" data-parameter-editor={row.name}>
            <div className="form-grid">
              <Field label={t("参数类型")} width="compact"><LibrarySelect ariaLabel={t("参数类型")} value={row.type} onChange={type => update(row, { type: type as ParameterDraft["type"] })} options={parameterTypes.map(type => ({ value: type, label: type }))} /></Field>
              <Field label={t("参数说明")} width="long"><Textarea value={row.description} onChange={event => update(row, { description: event.target.value })} /></Field>
            </div>
            <div className="parameter-editor-flags">{flag(row, "required", t("必填参数"))}{flag(row, "advanced", t("高级参数"))}{flag(row, "hasDefault", t("设置默认值"))}</div>
            {row.hasDefault && (row.type === "object" || row.type === "string-list") ? <ConfigurationEditor label={t("默认值")} value={row.defaultText} onChange={defaultText => update(row, { defaultText })} root={row.type === "string-list" ? "array" : "object"} definition={row.type === "string-list" ? { item: { type: "string", fixed: true } } : {}} /> : row.hasDefault ? <Field label={t("默认值")} hint={row.type === "string" ? t("字符串直接输入，留空表示空字符串。") : t("按参数类型输入 JSON；0、false、空列表和空对象都会保留。") }>
              {row.type === "boolean" ? <LibrarySelect ariaLabel={t("默认值")} value={row.defaultText} onChange={defaultText => update(row, { defaultText })} options={[{ value: "true", label: "true" }, { value: "false", label: "false" }]} />
                : <Textarea className={row.type !== "string" ? "parameter-default-json" : undefined} wrap={row.type !== "string" ? "off" : "soft"} value={row.defaultText} onChange={event => update(row, { defaultText: event.target.value })} />}
            </Field> : null}
            <ContentDisclosure className="parameter-constraints" headingLevel={5} title={<>{t("更多约束")}</>}>
              <div className="form-grid">
                <Field label={t("枚举选项")} hint={t("仅字符串；每行一个选项，留空表示不限制。") } wide><Textarea value={row.optionsText} onChange={event => update(row, { optionsText: event.target.value })} /></Field>
                <OptionalConstraintField key={`${row.key}:minimum`} label={t("最小值")} description={t("仅数值类型")} value={row.minimum} onChange={minimum => update(row, { minimum })} />
                <OptionalConstraintField key={`${row.key}:maximum`} label={t("最大值")} description={t("仅数值类型")} value={row.maximum} onChange={maximum => update(row, { maximum })} />
                <OptionalConstraintField key={`${row.key}:min-items`} label={t("最小项数")} description={t("仅字符串列表")} value={row.minItems} minValue={0} integer onChange={minItems => update(row, { minItems })} />
              </div>
            </ContentDisclosure>
          </div>
        </ContentDisclosure>)}
        <ListAddButton label={t("添加参数")} onAdd={addParameter} />
      </div>
    </>}
    </div>
    </div>
  </section>;
}

function OptionalConstraintField({
  label,
  description,
  value,
  onChange,
  minValue,
  integer = false
}: {
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  minValue?: number;
  integer?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const numericValue = value.trim() && Number.isFinite(Number(value)) ? Number(value) : undefined;

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const handleInput = () => {
      if (!input.value.trim()) onChange("");
    };
    input.addEventListener("input", handleInput);
    return () => input.removeEventListener("input", handleInput);
  }, [onChange]);

  return (
    <SlNumberField
      ref={inputRef}
      className="field-size-compact"
      label={label}
      description={description}
      {...(numericValue !== undefined ? { defaultValue: numericValue } : {})}
      {...(minValue !== undefined ? { minValue } : {})}
      step={integer ? 1 : 0.01}
      formatOptions={integer ? { maximumFractionDigits: 0 } : { maximumFractionDigits: 12 }}
      onValueChange={nextValue => onChange(String(nextValue))}
    />
  );
}

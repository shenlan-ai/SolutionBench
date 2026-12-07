import { ContentDisclosure } from "./content-disclosure";
import { Checkbox, Input, Textarea } from "./shenlan-controls";
import { useRef, useState } from "react";
import { t } from "../i18n";
import { Button, Field, InlineError, formatError } from "../ui";
import { AdvancedJSON } from "../workbench";
import { parameterDraft, parameterTypes, toggleParameterMode, type ParameterDraft, type ParameterEditorState } from "../templateParameterEditor";
import { LibrarySelect } from "./library-controls";
import { SolutionInstanceNameDefinition } from "./solution-instance-name";
import { ConfigurationEditor } from "./configuration-editor";
import { validateEditorFields } from "../configurationEditing";
import { EditableFieldList, InlineFieldName } from "./editable-field-list";

export function TemplateParameterEditor({ value, onChange, onRename }: {
  value: ParameterEditorState;
  onChange: (value: ParameterEditorState) => void;
  onRename: (from: string, to: string) => void;
}) {
  const [error, setError] = useState("");
  const container = useRef<HTMLElement>(null);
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
  return <section ref={container} className="template-parameter-editor" aria-label={t("模板参数编辑器")}>
    <SolutionInstanceNameDefinition />
    <div className="configuration-workspace">
    <div className="configuration-mode-bar"><div className="configuration-mode-row">
      <strong>{t("参数定义")}</strong>
      <Button type="button" variant="quiet" onClick={() => {
        try { validateEditorFields(container.current); onChange(toggleParameterMode(value)); setError(""); }
        catch (reason) { setError(formatError(reason)); }
      }}>{value.jsonMode ? t("使用参数表单") : t("编辑参数 JSON")}</Button>
    </div></div>
    <div className="configuration-panel">
    {error ? <InlineError>{error}</InlineError> : null}
    {value.jsonMode ? <AdvancedJSON label={t("其他参数 Schema")} hint={t("name 为系统字段；这里只编辑其他参数。无效 JSON 会保留草稿。")}
      value={value.json} onChange={json => { onChange({ ...value, json }); setError(""); }} /> : <>
      <EditableFieldList label={t("模板参数编辑器")} nameLabel={t("参数名称")} className="parameter-editor-list" rows={[
        ...value.rows.map(row => ({
          id: row.key,
          summaryLabel: row.name,
          name: <InlineFieldName value={row.name} label={t("参数名称")} validate={name => name === "name" || value.rows.some(item => item.key !== row.key && item.name === name) ? t("字段名不能为空、重复或使用内置保留名称。") : ""} onCommit={next => {
            let referenceName = row.referenceName;
            try { onRename(referenceName, next); referenceName = next; setError(""); }
            catch { setError(t("Manifest JSON 无效，请修正后检查参数引用。")); }
            update(row, { name: next, referenceName });
          }} />,
          value: <div className="field-list-summary-line parameter-summary">
            <span>{row.type}</span>
            <span>{row.required ? t("必填") : t("可选")}</span>
            <span>{row.hasDefault ? `${t("默认值")} · ${row.defaultText || t("空值")}` : t("无默认值")}</span>
            {row.advanced ? <span>{t("高级参数")}</span> : null}
          </div>,
          reorderLabel: t("拖动调整 {name}", { name: row.name }),
          removeLabel: t("删除参数"), onRemove: () => onChange({ ...value, rows: value.rows.filter(item => item.key !== row.key) }),
          details: <div className="parameter-editor-body" data-parameter-editor={row.name}>
            <div className="form-grid">
              <Field label={t("参数类型")} width="compact"><LibrarySelect ariaLabel={t("参数类型")} value={row.type} onChange={type => update(row, { type: type as ParameterDraft["type"] })} options={parameterTypes.map(type => ({ value: type, label: type }))} /></Field>
              <Field label={t("参数说明")} wide><Textarea value={row.description} onChange={event => update(row, { description: event.target.value })} /></Field>
            </div>
            <div className="parameter-editor-flags">{flag(row, "required", t("必填参数"))}{flag(row, "advanced", t("高级参数"))}{flag(row, "hasDefault", t("设置默认值"))}</div>
            {row.hasDefault && (row.type === "object" || row.type === "string-list") ? <ConfigurationEditor label={t("默认值")} value={row.defaultText} onChange={defaultText => update(row, { defaultText })} root={row.type === "string-list" ? "array" : "object"} definition={row.type === "string-list" ? { item: { type: "string", fixed: true } } : {}} /> : row.hasDefault ? <Field label={t("默认值")} hint={row.type === "string" ? t("字符串直接输入，留空表示空字符串。") : t("按参数类型输入 JSON；0、false、空列表和空对象都会保留。") }>
              {row.type === "boolean" ? <LibrarySelect ariaLabel={t("默认值")} value={row.defaultText} onChange={defaultText => update(row, { defaultText })} options={[{ value: "true", label: "true" }, { value: "false", label: "false" }]} />
                : <Textarea className={row.type !== "string" ? "parameter-default-json" : undefined} wrap={row.type !== "string" ? "off" : "soft"} value={row.defaultText} onChange={event => update(row, { defaultText: event.target.value })} />}
            </Field> : null}
            <ContentDisclosure className="parameter-constraints" headingLevel={5} title={<>{t("更多约束")}</>}>
              <div className="form-grid">
                <Field label={t("枚举选项")} hint={t("仅字符串；每行一个选项，留空表示不限制。") } wide><Textarea value={row.optionsText} onChange={event => update(row, { optionsText: event.target.value })} /></Field>
                <Field label={t("最小值")} hint={t("仅数值类型")}><Input inputMode="decimal" value={row.minimum} onChange={event => update(row, { minimum: event.target.value })} /></Field>
                <Field label={t("最大值")} hint={t("仅数值类型")}><Input inputMode="decimal" value={row.maximum} onChange={event => update(row, { maximum: event.target.value })} /></Field>
                <Field label={t("最小项数")} hint={t("仅字符串列表")}><Input inputMode="numeric" value={row.minItems} onChange={event => update(row, { minItems: event.target.value })} /></Field>
              </div>
            </ContentDisclosure>
          </div>
        }))
      ]} addLabel={t("添加参数")} onAdd={() => { const name = uniqueParameterName(); const row = parameterDraft({ name, description: "", type: "string", required: false }); onChange({ ...value, rows: [...value.rows, row] }); }} onReorder={reorder} />
    </>}
    </div>
    </div>
  </section>;
}

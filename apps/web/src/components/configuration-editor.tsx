import { ContentSection } from "./content-section";
import { Checkbox } from "@heroui/react";
import { Braces, ListTree, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { t } from "../i18n";
import { Button, InlineError, formatError } from "../ui";
import { emptyValue, parseConfiguration, validateEditorFields, valueKind, type ConfigurationField, type ValueKind } from "../configurationEditing";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./animate-ui/components/animate/tabs";
import { LibrarySelect } from "./library-controls";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { HelpTooltip } from "./help-tooltip";
import { EditableFieldList, InlineFieldName, useFieldListKeys, type EditableFieldRow } from "./editable-field-list";

const kinds: ValueKind[] = ["string", "number", "boolean", "object", "array", "null"];
function kindLabel(kind: ValueKind) {
  return { string: t("文本"), number: t("数值"), boolean: t("布尔值"), object: t("对象"), array: t("列表"), null: "null" }[kind];
}

export function ConfigurationEditor({ label, hint, value, onChange, root = "object", definition = {}, renderVisual, hideHeading = false, onModeChange, mode: controlledMode, validateValue }: {
  label: string; hint?: string; value: string; onChange: (value: string) => void;
  root?: "object" | "array"; definition?: ConfigurationField;
  renderVisual?: (value: Record<string, unknown>) => React.ReactNode;
  hideHeading?: boolean;
  onModeChange?: (mode: string) => void;
  mode?: string;
  validateValue?: (value: Record<string, unknown> | unknown[]) => void;
}) {
  const [internalMode, setMode] = useState("visual");
  const mode = controlledMode ?? internalMode;
  const [error, setError] = useState("");
  const container = useRef<HTMLElement>(null);
  const visualTab = useRef<HTMLButtonElement>(null);
  const jsonTab = useRef<HTMLButtonElement>(null);
  const modeID = useId();
  const errorID = useId();
  let parsed: Record<string, unknown> | unknown[] | undefined;
  let parseError = "";
  try { parsed = parseConfiguration(value, root); validateValue?.(parsed); } catch (reason) { parsed = undefined; parseError = formatError(reason); }
  useEffect(() => {
    container.current?.querySelector<HTMLTextAreaElement>("textarea.code-editor")?.setCustomValidity(parseError);
  }, [parseError, mode]);
  function changeMode(next: string) {
    try {
      validateEditorFields(container.current);
      if (next === "visual" && parseError) { setError(""); return false; }
      if (controlledMode === undefined) setMode(next);
      setError(""); onModeChange?.(next); return true;
    } catch (reason) { setError(formatError(reason)); return false; }
  }
  return <section className="configuration-editor" aria-label={label} data-configuration-editor data-editor-error={parseError || undefined} ref={container}>
    <Tabs value={mode} onValueChange={changeMode} className="configuration-tabs">
      <div className="configuration-workspace">
        <div className="configuration-mode-bar">
          <div className="configuration-mode-row">
            <div className="help-heading configuration-mode-heading"><strong className="configuration-mode-label">{hideHeading ? t("编辑方式") : label}</strong>{hint ? <HelpTooltip label={label}>{hint}</HelpTooltip> : null}</div>
            <TabsList className="configuration-mode-options" aria-label={t("{name}编辑模式", { name: label })} onKeyDown={event => {
              const next = event.key === "Home" ? "visual" : event.key === "End" ? "json" : ["ArrowLeft", "ArrowRight"].includes(event.key) ? mode === "visual" ? "json" : "visual" : undefined;
              if (!next) return;
              event.preventDefault();
              if (changeMode(next)) (next === "visual" ? visualTab : jsonTab).current?.focus();
            }}>
              <TabsTrigger ref={visualTab} id={`${modeID}-visual`} type="button" value="visual" aria-selected={mode === "visual"} aria-controls={`${modeID}-panel`} tabIndex={mode === "visual" ? 0 : -1}><ListTree size={14} aria-hidden="true" />{t("可视化编辑")}</TabsTrigger>
              <TabsTrigger ref={jsonTab} id={`${modeID}-json`} type="button" value="json" aria-selected={mode === "json"} aria-controls={`${modeID}-panel`} tabIndex={mode === "json" ? 0 : -1}><Braces size={14} aria-hidden="true" />{t("JSON 编辑")}</TabsTrigger>
            </TabsList>
          </div>
        </div>
        {mode === "visual" ? <TabsContent id={`${modeID}-panel`} aria-labelledby={`${modeID}-visual`} value="visual" className="configuration-panel" style={{ overflow: "visible" }}>
          {parsed !== undefined ? renderVisual ? renderVisual(parsed as Record<string, unknown>) : <StructuredValueEditor value={parsed} onChange={next => onChange(JSON.stringify(next, null, 2))} definition={definition} path={label} /> : <InlineError>{parseError}</InlineError>}
        </TabsContent> : <TabsContent id={`${modeID}-panel`} aria-labelledby={`${modeID}-json`} value="json" className="configuration-panel" style={{ overflow: "visible" }}>
          <Textarea aria-label={label} className="code-editor" spellCheck={false} wrap="off" value={value}
            aria-invalid={!!parseError} aria-describedby={parseError ? errorID : undefined} onChange={event => { setError(""); onChange(event.target.value); }} />
          {parseError ? <div id={errorID}><InlineError>{parseError}</InlineError></div> : null}
        </TabsContent>}
        {error && error !== parseError ? <div className="configuration-mode-error"><InlineError>{error}</InlineError></div> : null}
      </div>
    </Tabs>
  </section>;
}

export function StructuredValueEditor({ value, onChange, definition = {}, path = "", depth = 0 }: {
  value: unknown; onChange: (value: unknown) => void; definition?: ConfigurationField; path?: string; depth?: number;
}) {
  const type = valueKind(value);
  if (definition.readOnly) return <output className="configuration-readonly">{definition.displayValue ? t(definition.displayValue) : String(value)}</output>;
  if (type === "object") return <ObjectFieldList value={value as Record<string, unknown>} onChange={onChange} definition={definition} path={path} depth={depth} />;
  if (type === "array") return <ArrayFields value={value as unknown[]} onChange={onChange} definition={definition} path={path} depth={depth} />;
  if (type === "boolean") return <Checkbox className="parameter-editor-flag" aria-label={path} isSelected={value === true} onChange={onChange}>
    <Checkbox.Content><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control><span>{value ? t("已启用") : t("未启用")}</span></Checkbox.Content>
  </Checkbox>;
  if (type === "null") return <span className="configuration-null">null</span>;
  if (type === "number") return <NumericValue value={value as number} onChange={onChange} path={path} />;
  if (definition.choices) return <LibrarySelect ariaLabel={path} value={String(value)} onChange={onChange}
    options={definition.choices.some(choice => choice.value === value) ? definition.choices : [...definition.choices, { value: String(value), label: String(value) || t("请选择") }]} />;
  if (definition.options?.length) return <LibrarySelect ariaLabel={path} value={String(value)} onChange={onChange}
    options={[...new Set([...definition.options, String(value)])].map(option => ({ value: option, label: definition.optionLabels?.[option] ? t(definition.optionLabels[option]) : option || t("空字符串") }))} />;
  return definition.multiline || String(value).includes("\n") || String(value).length > 100
    ? <Textarea aria-label={path} value={String(value)} spellCheck={false} onChange={event => onChange(event.target.value)} />
    : <Input aria-label={path} value={String(value)} onChange={event => onChange(event.target.value)} />;
}

function NumericValue({ value, onChange, path }: { value: number; onChange: (value: number) => void; path: string }) {
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState("");
  const errorID = useId();
  useEffect(() => { setDraft(current => current.trim() && Number(current) === value ? current : String(value)); }, [value]);
  return <div className="configuration-number"><Input aria-label={path} inputMode="decimal" value={draft} aria-invalid={!!error} aria-describedby={error ? errorID : undefined}
    onChange={event => {
      const next = event.target.value;
      setDraft(next);
      const message = !next.trim() || !Number.isFinite(Number(next)) ? t("请输入有限数字。") : "";
      event.target.setCustomValidity(message); setError(message);
      if (!message) onChange(Number(next));
    }} />{error ? <span id={errorID} className="workbench-field-error">{error}</span> : null}</div>;
}

function uniqueFieldName(base: string, exists: (name: string) => boolean) {
  if (!exists(base)) return base;
  for (let index = 2; ; index += 1) {
    const candidate = `${base}_${index}`;
    if (!exists(candidate)) return candidate;
  }
}

function ValueRow({ label, name, value, onChange, onRemove, definition = {}, depth, actions }: {
  label: string; name: string; value: unknown; onChange: (value: unknown) => void; onRemove: () => void;
  definition?: ConfigurationField; depth: number; actions?: React.ReactNode;
}) {
  const type = valueKind(value);
  const complex = type === "object" || type === "array";
  const layout = complex ? "complex" : definition.multiline || definition.width === "full" ? "multiline" : definition.width ?? (type === "number" || type === "boolean" || type === "null" ? "compact" : definition.choices?.length || definition.options?.length ? "choice" : "standard");
  const heading = <><span className="configuration-label">{label}</span>{complex ? <span className="content-disclosure-count">{t("{count} 项", { count: type === "array" ? (value as unknown[]).length : Object.keys(value as object).length })}</span> : null}</>;
  const controls = <div className="configuration-row-actions">
    {!definition.fixed && definition.removable !== false ? <LibrarySelect ariaLabel={t("{name}的值类型", { name })} value={type} onChange={next => onChange(emptyValue(next as ValueKind))} options={kinds.map(kind => ({ value: kind, label: kindLabel(kind) }))} /> : null}
    {actions}{definition.removable !== false ? <Button type="button" variant="quiet" aria-label={t("移除 {name}", { name })} onClick={onRemove}><Trash2 size={14} /></Button> : null}
  </div>;
  const body = <><StructuredValueEditor value={value} onChange={onChange} definition={definition} path={name} depth={depth + 1} /></>;
  return <div className={`configuration-row configuration-size-${layout}${complex ? "" : " configuration-row-scalar"}`}>
    {complex ? <ContentSection className="configuration-group" headingLevel={depth === 0 ? 4 : 5} title={heading} actions={<>{definition.hint ? <HelpTooltip label={label}>{t(definition.hint)}</HelpTooltip> : null}{controls}</>}><div className="configuration-group-body">{body}</div>
    </ContentSection> : <><div className="configuration-row-heading"><div className="help-heading">{heading}{definition.hint ? <HelpTooltip label={label}>{t(definition.hint)}</HelpTooltip> : null}</div>{controls}</div>{body}</>}
  </div>;
}

export function ObjectFieldList({ value, onChange, definition, path, depth = 0, extraRows = [], reservedNames = [] }: {
  value: Record<string, unknown>; onChange: (value: unknown) => void; definition: ConfigurationField; path: string; depth?: number; extraRows?: EditableFieldRow[]; reservedNames?: string[];
}) {
  const fields = typeof definition.fields === "function" ? definition.fields(value) : definition.fields ?? {};
  const entries = Object.entries(value);
  const [ids, setIDs] = useState<Record<string, string>>({});
  const rowID = (key: string) => ids[key] ?? `${path}.${key}`;
  const update = (key: string, next: unknown) => onChange(fields[key]?.onValueChange ? fields[key].onValueChange!(value, next) : { ...value, [key]: next });
  if (definition.closed) return <div className="configuration-fields">{entries.map(([key, item]) => <ValueRow key={key} name={`${path}.${key}`} label={fields[key]?.label ? t(fields[key].label!) : key} value={item} definition={{ defaultExpanded: true, ...fields[key] ?? definition.additional, removable: false }} depth={depth} onChange={next => update(key, next)} onRemove={() => {}} />)}</div>;
  const rows: EditableFieldRow[] = entries.map(([key, item]) => {
    const descriptor = { defaultExpanded: true, ...fields[key] ?? definition.additional };
    const label = fields[key]?.label ? t(fields[key].label!) : key;
    const name = `${path}.${key}`, type = valueKind(item), complex = type === "object" || type === "array";
    const editor = <StructuredValueEditor value={item} definition={descriptor} path={name} depth={depth + 1} onChange={next => update(key, next)} />;
    return {
      id: rowID(key),
      name: fields[key] ? <div className="help-heading"><span className="configuration-label">{label}</span>{descriptor.hint ? <HelpTooltip label={label}>{t(descriptor.hint)}</HelpTooltip> : null}</div> : <InlineFieldName value={key} validate={next => (next !== key && Object.hasOwn(value, next)) || reservedNames.includes(next) ? t("字段名不能为空、重复或使用内置保留名称。") : ""} onCommit={next => {
        setIDs({ ...ids, [next]: rowID(key) }); onChange(Object.fromEntries(entries.map(([name, item]) => [name === key ? next : name, item])));
      }} />,
      value: <>{!descriptor.fixed && !descriptor.readOnly ? <LibrarySelect ariaLabel={t("{name}的值类型", { name })} value={type} onChange={next => update(key, emptyValue(next as ValueKind))} options={kinds.map(kind => ({ value: kind, label: kindLabel(kind) }))} /> : null}{complex ? <span className="field-list-preview">{t("{count} 项", { count: type === "array" ? (item as unknown[]).length : Object.keys(item as object).length })}</span> : editor}</>,
      details: complex ? editor : undefined,
      removeLabel: t("移除 {name}", { name: label }),
      onRemove: descriptor.removable === false || descriptor.readOnly ? undefined : () => onChange(Object.fromEntries(entries.filter(([name]) => name !== key)))
    };
  });
  rows.push(...extraRows);
  return <EditableFieldList label={path || t("配置字段")} rows={rows} className="configuration-field-list" addLabel={t("添加字段")} onAdd={() => {
    const name = uniqueFieldName("field", next => Object.hasOwn(value, next) || reservedNames.includes(next));
    const descriptor = fields[name] ?? definition.additional;
    setIDs({ ...ids, [name]: crypto.randomUUID() });
    onChange({ ...value, [name]: structuredClone(descriptor?.initial ?? emptyValue(descriptor?.type ?? "string")) });
  }} />;
}

function ArrayFields({ value, onChange, definition, path, depth }: {
  value: unknown[]; onChange: (value: unknown) => void; definition: ConfigurationField; path: string; depth: number;
}) {
  const [type, setType] = useState<ValueKind>(definition.item?.type ?? "string");
  const keys = useFieldListKeys(value.length);
  function move(from: number, to: number) {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    keys.move(from, to); onChange(next);
  }
  function append(item: unknown) { keys.append(); onChange([...value, item]); }
  const row = (item: unknown, index: number): EditableFieldRow => {
    const descriptor = { defaultExpanded: true, ...definition.item };
    const name = `${path}[${index}]`, kind = valueKind(item), complex = kind === "object" || kind === "array";
    const change = (next: unknown) => onChange(value.map((old, current) => current === index ? next : old));
    const editor = <StructuredValueEditor value={item} path={name} definition={descriptor} depth={depth + 1} onChange={change} />;
    return {
      id: keys.ids[index],
      name: <span>{t("第 {index} 项", { index: index + 1 })}</span>,
      value: <>{!descriptor.fixed ? <LibrarySelect ariaLabel={t("{name}的值类型", { name })} value={kind} onChange={next => { setType(next as ValueKind); change(emptyValue(next as ValueKind)); }} options={kinds.map(kind => ({ value: kind, label: kindLabel(kind) }))} /> : null}{complex ? <span className="field-list-preview">{t("{count} 项", { count: kind === "array" ? (item as unknown[]).length : Object.keys(item as object).length })}</span> : editor}</>,
      details: complex ? editor : undefined,
      onRemove: descriptor.removable !== false ? () => { keys.remove(index); onChange(value.filter((_, current) => current !== index)); } : undefined,
      removeLabel: t("移除 {name}", { name }),
      reorderLabel: t("拖动调整 {name}", { name })
    };
  };
  return <EditableFieldList label={path || t("列表")} rows={value.map((item, index) => row(item, index))} className="configuration-array-list" addLabel={t("添加条目")} onAdd={() => append(structuredClone(definition.item?.initial ?? emptyValue(type)))} onReorder={move} />;
}

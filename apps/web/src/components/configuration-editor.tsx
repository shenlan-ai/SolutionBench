import { Checkbox, Input, PersistentTabs, Textarea } from "./shenlan-controls";
import { SlNumberField } from "@shenlan/ui";
import { Braces, ListTree } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { t } from "../i18n";
import { Button, InlineError, formatError } from "../ui";
import { emptyValue, parseConfiguration, validateEditorFields, valueKind, type ConfigurationField, type ValueKind } from "../configurationEditing";
import { LibrarySelect } from "./library-controls";
import { HelpTooltip } from "./help-tooltip";
import { ContentDisclosure } from "./content-disclosure";
import { EditableFieldList, InlineFieldName, useFieldListKeys, type EditableFieldRow } from "./editable-field-list";
import { TaskSchemaForm } from "./task-schema-form";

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
  const activeEditor = useRef<HTMLElement>(null);
  const errorID = useId();
  let parsed: Record<string, unknown> | unknown[] | undefined;
  let parseError = "";
  try { parsed = parseConfiguration(value, root); validateValue?.(parsed); } catch (reason) { parsed = undefined; parseError = formatError(reason); }
  useEffect(() => {
    container.current?.querySelector<HTMLTextAreaElement>("textarea.code-editor, .code-editor textarea")?.setCustomValidity(parseError);
  }, [parseError, mode]);
  function changeMode(next: string) {
    if (next === "visual" && parseError) {
      setError("");
      return false;
    }
    try {
      if (next === "json" && activeEditor.current?.isConnected) {
        flushSync(() => {
          const inlineEdit = activeEditor.current?.closest('[data-slot="inline-edit"]');
          if (inlineEdit) {
            activeEditor.current?.dispatchEvent(
              new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true
              })
            );
          } else {
            activeEditor.current?.blur();
          }
        });
        activeEditor.current = null;
      }
      validateEditorFields(container.current);
      if (controlledMode === undefined) setMode(next);
      setError(""); onModeChange?.(next); return true;
    } catch (reason) { setError(formatError(reason)); return false; }
  }
  return <section className="configuration-editor" aria-label={label} data-configuration-editor data-editor-error={parseError || undefined} ref={container}
    onFocusCapture={event => {
      if (event.target instanceof HTMLElement && !event.target.closest('[role="tab"]')) activeEditor.current = event.target;
    }}>
    <div className="configuration-workspace">
      <div className="configuration-mode-bar">
        <div className="configuration-mode-row">
          <div className="help-heading configuration-mode-heading"><strong className="configuration-mode-label">{hideHeading ? t("编辑方式") : label}</strong>{hint ? <HelpTooltip label={label}>{hint}</HelpTooltip> : null}</div>
        </div>
      </div>
      <PersistentTabs
        className="configuration-tabs"
        value={mode}
        ariaLabel={t("{name}编辑模式", { name: label })}
        onValueChange={changeMode}
        items={[
          {
            id: "visual",
            label: <><ListTree size={14} aria-hidden="true" />{t("可视化编辑")}</>,
            content: <div className="configuration-panel">
              {parsed !== undefined ? renderVisual ? renderVisual(parsed as Record<string, unknown>) : <StructuredValueEditor value={parsed} onChange={next => onChange(JSON.stringify(next, null, 2))} definition={definition} path={label} title={null} /> : <InlineError>{parseError}</InlineError>}
            </div>
          },
          {
            id: "json",
            label: <><Braces size={14} aria-hidden="true" />{t("JSON 编辑")}</>,
            content: <div className="configuration-panel">
              <Textarea aria-label={label} className="code-editor" spellCheck={false} wrap="off" value={value}
                aria-invalid={!!parseError} aria-describedby={parseError ? errorID : undefined} onChange={event => { setError(""); onChange(event.target.value); }} />
              {parseError ? <div id={errorID}><InlineError>{parseError}</InlineError></div> : null}
            </div>
          }
        ]}
      />
      {error && error !== parseError ? <div className="configuration-mode-error"><InlineError>{error}</InlineError></div> : null}
    </div>
  </section>;
}

export function StructuredValueEditor({ value, onChange, definition = {}, path = "", depth = 0, title }: {
  value: unknown; onChange: (value: unknown) => void; definition?: ConfigurationField; path?: string; depth?: number; title?: string | null;
}) {
  if (definition.presentation === "contract") return <TaskContractEditor value={value} onChange={onChange} definition={definition} path={path} depth={depth} />;
  if (definition.presentation === "schema") return <SchemaEditor value={value} onChange={onChange} definition={definition} path={path} depth={depth} />;
  const type = valueKind(value);
  if (definition.readOnly) return <output className="configuration-readonly">{definition.displayValue ? t(definition.displayValue) : String(value)}</output>;
  if (type === "object") return <ObjectFieldList value={value as Record<string, unknown>} onChange={onChange} definition={definition} path={path} depth={depth} title={title} />;
  if (type === "array") return <ArrayFields value={value as unknown[]} onChange={onChange} definition={definition} path={path} depth={depth} title={title} />;
  if (type === "boolean") return <Checkbox className="parameter-editor-flag" aria-label={path} checked={value === true} onCheckedChange={onChange}>
    <span>{value ? t("已启用") : t("未启用")}</span>
  </Checkbox>;
  if (type === "null") return <span className="configuration-null">null</span>;
  if (type === "number") return <NumericValue value={value as number} onChange={onChange} path={path} step={definition.step} formatOptions={definition.formatOptions} />;
  if (definition.choices) return <LibrarySelect ariaLabel={path} value={String(value)} onChange={onChange}
    options={definition.choices.some(choice => choice.value === value) ? definition.choices : [...definition.choices, { value: String(value), label: String(value) || t("请选择") }]} />;
  if (definition.options?.length) return <LibrarySelect ariaLabel={path} value={String(value)} onChange={onChange}
    options={[...new Set([...definition.options, String(value)])].map(option => ({ value: option, label: definition.optionLabels?.[option] ? t(definition.optionLabels[option]) : option || t("空字符串") }))} />;
  return definition.multiline || String(value).includes("\n") || String(value).length > 100
    ? <Textarea aria-label={path} value={String(value)} spellCheck={false} onChange={event => onChange(event.target.value)} />
    : <Input aria-label={path} value={String(value)} onChange={event => onChange(event.target.value)} />;
}

function NumericValue({ value, onChange, path, step = 0.01, formatOptions }: {
  value: number; onChange: (value: number) => void; path: string;
  step?: number; formatOptions?: Intl.NumberFormatOptions;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const invalidDraft = useRef<string | null>(null);
  const restoreInvalidDraft = () => {
    const input = shellRef.current?.querySelector<HTMLInputElement>(
      '[data-slot="number-field-control"]'
    );
    if (!input || invalidDraft.current === null) return;
    input.value = invalidDraft.current;
    const message = t("请输入有效数值。");
    input.setCustomValidity(message);
    input.setAttribute("aria-invalid", "true");
    shellRef.current?.setAttribute("data-editor-error", message);
  };
  useLayoutEffect(restoreInvalidDraft);
  return (
    <div
      ref={shellRef}
      className="configuration-number-shell"
      onInputCapture={event => {
        if (!(event.target instanceof HTMLInputElement)) return;
        const raw = event.target.value.trim().replaceAll(",", "");
        const valid = raw !== "" && /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw) && Number.isFinite(Number(raw));
        invalidDraft.current = valid ? null : event.target.value;
        event.target.setCustomValidity(valid ? "" : t("请输入有效数值。"));
        event.target.toggleAttribute("aria-invalid", !valid);
        if (valid) shellRef.current?.removeAttribute("data-editor-error");
        else shellRef.current?.setAttribute("data-editor-error", t("请输入有效数值。"));
      }}
    >
      <SlNumberField
        className="configuration-number field-size-compact"
        label={path || t("数值")}
        value={Number.isFinite(value) ? value : undefined}
        step={step}
        formatOptions={formatOptions ?? { maximumFractionDigits: 12 }}
        required
        invalid={!Number.isFinite(value)}
        onValueChange={onChange}
        onBlur={() => {
          if (invalidDraft.current !== null) window.requestAnimationFrame(restoreInvalidDraft);
        }}
      />
    </div>
  );
}


const schemaTypeOptions = ["object", "string", "number", "integer", "boolean", "array", "null"] as const;
const schemaTypeLabels: Record<string, string> = {
  object: "对象",
  string: "文本",
  number: "数值",
  integer: "整数",
  boolean: "布尔值",
  array: "列表",
  null: "空值"
};
const schemaStructuralKeys = new Set([
  "properties", "required", "items", "anyOf", "oneOf", "allOf", "$defs", "additionalProperties", "enum"
]);
const schemaCoreKeys = new Set(["type", "title", "description"]);

function isSchemaObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function schemaTypeName(schema: Record<string, unknown>) {
  if (Array.isArray(schema.type)) return schema.type.filter(item => typeof item === "string").join(" | ") || t("未指定");
  if (typeof schema.type === "string" && schema.type) return schema.type;
  if (schema.$ref) return "$ref";
  if (Array.isArray(schema.anyOf)) return "anyOf";
  if (Array.isArray(schema.oneOf)) return "oneOf";
  if (Array.isArray(schema.allOf)) return "allOf";
  if (isSchemaObject(schema.properties)) return "object";
  if (Object.hasOwn(schema, "items")) return "array";
  return t("未指定");
}

function schemaChildCount(schema: Record<string, unknown>) {
  return isSchemaObject(schema.properties) ? Object.keys(schema.properties).length : 0;
}

function schemaChildCountMeta(schema: Record<string, unknown>) {
  const count = schemaChildCount(schema);
  if (count === 0) return null;
  return <span className="schema-child-count">{t("{count} 个字段", { count })}</span>;
}

function schemaFieldLabel(descriptor: ConfigurationField | undefined, key: string) {
  return descriptor?.label ? t(descriptor.label) : key;
}

function fieldControl(descriptor: ConfigurationField | undefined, value: unknown): ConfigurationField {
  if (descriptor) return descriptor;
  if (isSchemaObject(value)) return { type: "object" };
  if (Array.isArray(value)) return { type: "array" };
  return { type: valueKind(value) };
}

const taskContractSpecs: Array<{ key: string; defaultOpen: boolean }> = [
  { key: "input_schema", defaultOpen: true },
  { key: "output_schema", defaultOpen: true },
  { key: "reference_schema", defaultOpen: false },
  { key: "asset_schema", defaultOpen: false }
];

function TaskContractEditor({ value, onChange, definition, path, depth }: {
  value: unknown; onChange: (value: unknown) => void; definition: ConfigurationField; path: string; depth: number;
}) {
  const contract = isSchemaObject(value) ? value : {};
  const fields = typeof definition.fields === "function" ? definition.fields(contract) : definition.fields ?? {};
  const update = (key: string, next: unknown) => onChange({ ...contract, [key]: next });
  return <div className="task-contract-editor" data-task-contract-editor data-configuration-item-count="4">
    {taskContractSpecs.map(({ key, defaultOpen }) => {
      const descriptor: ConfigurationField = fields[key] ?? { presentation: "schema", type: "object", fixed: true };
      const label = t(descriptor.label ?? key);
      return <ContentDisclosure
        key={key}
        className="task-contract-bubble"
        data-task-contract-bubble
        data-task-contract-key={key}
        triggerMode="title"
        defaultOpen={defaultOpen}
        validate={false}
        title={label}
        expandLabel={t("展开 {name}", { name: label })}
        collapseLabel={t("收起 {name}", { name: label })}
      >
        {descriptor.hint ? <p className="task-contract-hint">{t(descriptor.hint)}</p> : null}
        <TaskSchemaForm
          value={contract[key] ?? {}}
          onChange={next => update(key, next)}
          path={`${path}.${key}`}
          depth={depth + 1}
          emptyMessage={t("尚未配置此契约。")}
          addLabel={t("添加第一个字段")}
        />
      </ContentDisclosure>;
    })}
  </div>;
}
export function SchemaEditor({ value, onChange, definition, path = "", depth = 0, emptyMessage, addLabel, defaultMetaOpen = false }: {
  value: unknown; onChange: (value: unknown) => void; definition: ConfigurationField; path?: string; depth?: number; emptyMessage?: string; addLabel?: string; defaultMetaOpen?: boolean;
}) {
  const schema = isSchemaObject(value) ? value : {};
  const descriptors = typeof definition.fields === "function" ? definition.fields(schema) : definition.fields ?? {};
  const properties = isSchemaObject(schema.properties) ? schema.properties as Record<string, unknown> : {};
  const requiredNames = Array.isArray(schema.required)
    ? schema.required.filter((name): name is string => typeof name === "string")
    : [];
  const [ids, setIDs] = useState<Record<string, string>>({});
  const [draftIDs, setDraftIDs] = useState<Set<string>>(() => new Set());
  const nestedDefinition: ConfigurationField = { ...definition, presentation: "schema" };
  const propertyPath = (key: string) => `${path}.properties.${key}`;
  const rowID = (key: string) => ids[key] ?? propertyPath(key);

  function replaceSchema(next: Record<string, unknown>) {
    onChange(next);
  }

  function updateKey(key: string, next: unknown) {
    const updated = { ...schema };
    if (next === undefined) delete updated[key];
    else updated[key] = next;
    replaceSchema(updated);
  }

  function updateProperties(next: Record<string, unknown>) {
    updateKey("properties", Object.keys(next).length ? next : undefined);
  }

  function updateRequired(name: string, checked: boolean) {
    const next = new Set(requiredNames);
    if (checked) next.add(name);
    else next.delete(name);
    updateKey("required", next.size ? Array.from(next) : undefined);
  }

  function renameProperty(from: string, to: string) {
    if (from === to) return;
    const nextProperties = Object.fromEntries(
      Object.entries(properties).map(([name, item]) => [name === from ? to : name, item])
    );
    const currentID = rowID(from);
    setIDs(current => {
      const next = { ...current };
      delete next[from];
      next[to] = currentID;
      return next;
    });
    const nextSchema: Record<string, unknown> = { ...schema, properties: nextProperties };
    if (requiredNames.length) nextSchema.required = requiredNames.map(name => name === from ? to : name);
    replaceSchema(nextSchema);
  }

  function removeProperty(key: string) {
    const nextProperties = Object.fromEntries(Object.entries(properties).filter(([name]) => name !== key));
    const nextRequired = requiredNames.filter(name => name !== key);
    const nextSchema = { ...schema };
    if (Object.keys(nextProperties).length) nextSchema.properties = nextProperties;
    else delete nextSchema.properties;
    if (nextRequired.length) nextSchema.required = nextRequired;
    else delete nextSchema.required;
    replaceSchema(nextSchema);
  }

  function addProperty() {
    const name = uniqueFieldName("field", candidate => Object.hasOwn(properties, candidate) || requiredNames.includes(candidate));
    const id = crypto.randomUUID();
    setIDs(current => ({ ...current, [name]: id }));
    setDraftIDs(current => new Set(current).add(id));
    updateProperties({ ...properties, [name]: { type: "string" } });
  }

  const propertyRows: EditableFieldRow[] = Object.entries(properties).map(([key, item]) => {
    const id = rowID(key);
    const propertySchema = isSchemaObject(item) ? item : { type: "string" };
    const type = schemaTypeName(propertySchema);
    const required = requiredNames.includes(key);
    return {
      id,
      nameText: propertyPath(key),
      name: <InlineFieldName
        value={key}
        hideLabel
        draft={draftIDs.has(id)}
        validate={next => next !== key && (Object.hasOwn(properties, next) || requiredNames.includes(next))
          ? t("字段名不能为空、重复或使用内置保留名称。")
          : ""}
        onCommit={next => renameProperty(key, next)}
      />,
      headerMeta: <>
        <code className="schema-badge schema-type-badge">{type}</code>
        <span className={`schema-badge ${required ? "schema-required-badge" : "schema-optional-badge"}`}>{required ? t("必填") : t("可选")}</span>
        {schemaChildCountMeta(propertySchema)}
      </>,
      content: <div className="schema-property-form">
        <div className="schema-property-required-control">
          <Checkbox aria-label={t("{name}为必填字段", { name: key })} checked={required} onCheckedChange={checked => updateRequired(key, checked === true)}>
            <span>{t("必填字段")}</span>
          </Checkbox>
        </div>
        <SchemaEditor
          value={propertySchema}
          onChange={next => updateProperties({ ...properties, [key]: next })}
          definition={nestedDefinition}
          path={propertyPath(key)}
          depth={depth + 1}
        />
      </div>,
      dataAttributes: {
        "data-schema-field-bubble": "true",
        "data-schema-field-type": type,
        "data-schema-field-required": required ? "true" : "false",
        "data-schema-depth": depth
      },
      removeLabel: t("移除字段 {name}", { name: key }),
      onRemove: () => removeProperty(key)
    };
  });

  const showItems = schema.type === "array" || Object.hasOwn(schema, "items");
  const existingAdvancedKeys = Object.keys(schema).filter(key => !schemaStructuralKeys.has(key) && !schemaCoreKeys.has(key));
  const knownConstraintKeys = Object.keys(descriptors).filter(key => !schemaStructuralKeys.has(key) && !schemaCoreKeys.has(key));
  const availableConstraintKeys = knownConstraintKeys.filter(key => !Object.hasOwn(schema, key));
  const [constraintKey, setConstraintKey] = useState("");
  const itemsSchema = isSchemaObject(schema.items) ? schema.items : undefined;

  function addConstraint(key: string) {
    if (!key) return;
    const descriptor = descriptors[key];
    const initial = descriptor?.type === "number"
      ? 0
      : descriptor?.type === "boolean"
        ? false
        : descriptor?.type === "array"
          ? []
          : descriptor?.type === "object"
            ? {}
            : "";
    updateKey(key, structuredClone(initial));
    setConstraintKey("");
  }

  return <div className="schema-editor" data-schema-editor="true" data-schema-depth={depth}>
    <ContentDisclosure defaultOpen={defaultMetaOpen} headingLevel={5} triggerMode="title" validate={false} title={t("结构设置")} data-schema-settings>
      <div className="schema-editor-meta">
      <div className="schema-editor-field" data-schema-field="type">
        <div className="schema-editor-label"><span>{t("数据类型")}</span><HelpTooltip label={t("数据类型")}>{t("描述该字段值的 JSON 类型。")}</HelpTooltip></div>
        <LibrarySelect
          ariaLabel={t("{name}的数据类型", { name: path })}
          value={typeof schema.type === "string" ? schema.type : ""}
          onChange={next => updateKey("type", next || undefined)}
          options={[{ value: "", label: t("未指定") }, ...schemaTypeOptions.map(type => ({ value: type, label: `${t(schemaTypeLabels[type])} · ${type}` }))]}
        />
      </div>
      <div className="schema-editor-field" data-schema-field="title">
        <div className="schema-editor-label"><span>{t("标题")}</span></div>
        <Input
          aria-label={t("{name}的标题", { name: path })}
          value={typeof schema.title === "string" ? schema.title : ""}
          placeholder={t("可选，用于向使用者说明字段含义")}
          onChange={event => updateKey("title", event.target.value || undefined)}
        />
      </div>
      <div className="schema-editor-field schema-editor-field-wide" data-schema-field="description">
        <div className="schema-editor-label"><span>{t("说明")}</span></div>
        <Textarea
          aria-label={t("{name}的说明", { name: path })}
          value={typeof schema.description === "string" ? schema.description : ""}
          placeholder={t("可选，说明字段的用途、格式或示例")}
          onChange={event => updateKey("description", event.target.value || undefined)}
        />
      </div>
      <div className="schema-editor-required-summary">
        <span>{t("必填字段")}</span>
        <span>{requiredNames.length ? requiredNames.map(name => <code key={name}>{name}</code>) : t("无")}</span>
      </div>
      </div>
    </ContentDisclosure>

    <section className="schema-editor-section" data-schema-properties="true">
      <div className="schema-editor-section-heading">
        <div>
          <h5>{t("字段定义")}</h5>
          <p>{t("每个字段使用一个独立气泡；展开后可单独编辑字段结构和必填设置。")}</p>
        </div>
      </div>
      {propertyRows.length === 0 ? <div className="schema-editor-empty">{emptyMessage ?? t("尚无字段，添加字段开始配置。")}</div> : null}
      <EditableFieldList
        label={`${path}.properties`}
        title={null}
        rows={propertyRows}
        className="schema-property-list"
        valueColumn={false}
        defaultOpen={false}
        addLabel={propertyRows.length === 0 ? (addLabel ?? t("添加字段")) : t("添加字段")}
        onAdd={addProperty}
      />
    </section>

    {showItems ? <section className="schema-editor-section" data-schema-items="true">
      <div className="schema-editor-section-heading">
        <div>
          <h5>{t("条目结构")}</h5>
          <p>{t("列表中的每一项都遵循这个结构。")}</p>
        </div>
        {itemsSchema ? <Button type="button" variant="ghost" size="sm" onClick={() => updateKey("items", undefined)}>{t("移除")}</Button> : null}
      </div>
      {itemsSchema ? <ContentDisclosure
        defaultOpen={false}
        headingLevel={5}
        triggerMode="title"
        title={<span>{t("条目结构")}<code className="schema-badge schema-type-badge">{schemaTypeName(itemsSchema)}</code></span>}
      >
        <SchemaEditor value={itemsSchema} onChange={next => updateKey("items", next)} definition={nestedDefinition} path={`${path}.items`} depth={depth + 1} />
      </ContentDisclosure> : Array.isArray(schema.items) ? <SchemaArrayEditor
        value={schema.items}
        onChange={next => updateKey("items", next)}
        definition={nestedDefinition}
        path={`${path}.items`}
        depth={depth + 1}
        itemLabel={index => t("第 {index} 个结构", { index })}
        addLabel={t("添加结构")}
      /> : <div className="schema-editor-empty">
        <span>{t("尚未设置条目结构。")}</span>
        <Button type="button" variant="quiet" size="sm" onClick={() => updateKey("items", { type: "string" })}>{t("设置条目结构")}</Button>
      </div>}
    </section> : null}

    {(["anyOf", "oneOf", "allOf"] as const).map(key => Array.isArray(schema[key]) ? <section key={key} className="schema-editor-section" data-schema-composition={key}>
      <div className="schema-editor-section-heading">
        <div>
          <h5>{key === "anyOf" ? t("满足任一结构") : key === "oneOf" ? t("仅满足一个结构") : t("满足全部结构")}</h5>
          <p>{t("每个候选结构使用一个独立气泡。")}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => updateKey(key, undefined)}>{t("移除")}</Button>
      </div>
      <SchemaArrayEditor
        value={schema[key] as unknown[]}
        onChange={next => updateKey(key, next)}
        definition={nestedDefinition}
        path={`${path}.${key}`}
        depth={depth + 1}
        itemLabel={index => t("结构 {index}", { index })}
        addLabel={t("添加结构")}
      />
    </section> : null)}

    {isSchemaObject(schema.$defs) ? <section className="schema-editor-section" data-schema-defs="true">
      <div className="schema-editor-section-heading">
        <div>
          <h5>{t("结构定义")}</h5>
          <p>{t("复用结构使用独立气泡维护。")}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => updateKey("$defs", undefined)}>{t("移除")}</Button>
      </div>
      <SchemaMapEditor
        value={schema.$defs}
        onChange={next => updateKey("$defs", next)}
        definition={nestedDefinition}
        path={`${path}.$defs`}
        depth={depth + 1}
      />
    </section> : null}

    {Object.hasOwn(schema, "additionalProperties") ? <section className="schema-editor-section" data-schema-additional-properties="true">
      <div className="schema-editor-section-heading">
        <div>
          <h5>{t("允许额外字段")}</h5>
          <p>{t("控制对象是否允许出现未在字段定义中声明的字段。")}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => updateKey("additionalProperties", undefined)}>{t("移除")}</Button>
      </div>
      {typeof schema.additionalProperties === "boolean" ? <Checkbox
        aria-label={t("允许额外字段")}
        checked={schema.additionalProperties}
        onCheckedChange={checked => updateKey("additionalProperties", checked === true)}
      ><span>{t("允许额外字段")}</span></Checkbox> : isSchemaObject(schema.additionalProperties) ? <ContentDisclosure
        defaultOpen={false}
        headingLevel={5}
        triggerMode="title"
        title={<span>{t("额外字段结构")}<code className="schema-badge schema-type-badge">{schemaTypeName(schema.additionalProperties)}</code></span>}
      >
        <SchemaEditor value={schema.additionalProperties} onChange={next => updateKey("additionalProperties", next)} definition={nestedDefinition} path={`${path}.additionalProperties`} depth={depth + 1} />
      </ContentDisclosure> : null}
    </section> : null}

    {Array.isArray(schema.enum) ? <section className="schema-editor-section" data-schema-enum="true">
      <div className="schema-editor-section-heading">
        <div>
          <h5>{t("枚举值")}</h5>
          <p>{t("枚举值使用独立的可折叠条目编辑。")}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => updateKey("enum", undefined)}>{t("移除")}</Button>
      </div>
      <StructuredValueEditor
        value={schema.enum}
        definition={{ type: "array", item: { type: "string", fixed: true } }}
        path={`${path}.enum`}
        depth={depth + 1}
        title={null}
        onChange={next => updateKey("enum", next)}
      />
    </section> : null}

    {(existingAdvancedKeys.length > 0 || availableConstraintKeys.length > 0) ? <ContentDisclosure
      defaultOpen={false}
      headingLevel={5}
      triggerMode="title"
      title={<span>{t("约束与扩展")}<span className="content-disclosure-count">{t("{count} 项", { count: existingAdvancedKeys.length })}</span></span>}
    >
      <div className="schema-editor-advanced">
        {existingAdvancedKeys.map(key => {
          const descriptor = descriptors[key];
          const valueForKey = schema[key];
          return <div className="schema-editor-constraint" key={key} data-schema-constraint={key}>
            <div className="schema-editor-label"><span>{schemaFieldLabel(descriptor, key)}</span>{descriptor?.hint ? <HelpTooltip label={schemaFieldLabel(descriptor, key)}>{t(descriptor.hint)}</HelpTooltip> : null}</div>
            <div className="schema-editor-constraint-control">
              <StructuredValueEditor value={valueForKey} definition={fieldControl(descriptor, valueForKey)} path={`${path}.${key}`} depth={depth + 1} title={null} onChange={next => updateKey(key, next)} />
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => updateKey(key, undefined)}>{t("移除")}</Button>
          </div>;
        })}
        {availableConstraintKeys.length > 0 ? <div className="schema-editor-add-constraint">
          <div className="schema-editor-label"><span>{t("添加约束")}</span></div>
          <LibrarySelect
            ariaLabel={t("添加约束")}
            value={constraintKey}
            onChange={addConstraint}
            options={[{ value: "", label: t("选择约束") }, ...availableConstraintKeys.map(key => ({ value: key, label: schemaFieldLabel(descriptors[key], key) }))]}
          />
        </div> : null}
      </div>
    </ContentDisclosure> : null}
  </div>;
}

function SchemaArrayEditor({ value, onChange, definition, path, depth, itemLabel, addLabel }: {
  value: unknown[]; onChange: (value: unknown[]) => void; definition: ConfigurationField; path: string; depth: number; itemLabel: (index: number) => string; addLabel: string;
}) {
  const keys = useFieldListKeys(value.length);
  function move(from: number, to: number) {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    keys.move(from, to);
    onChange(next);
  }
  const rows: EditableFieldRow[] = value.map((item, index) => {
    const schema = isSchemaObject(item) ? item : { type: "string" };
    const type = schemaTypeName(schema);
    return {
      id: keys.ids[index],
      nameText: `${path}[${index}]`,
      name: <span>{itemLabel(index + 1)}</span>,
      headerMeta: <><code className="schema-badge schema-type-badge">{type}</code>{schemaChildCountMeta(schema)}</>,
      content: <SchemaEditor value={schema} onChange={next => onChange(value.map((old, current) => current === index ? next : old))} definition={definition} path={`${path}[${index}]`} depth={depth + 1} />,
      defaultOpen: false,
      dataAttributes: { "data-schema-field-bubble": "true", "data-schema-field-type": type, "data-schema-depth": depth },
      removeLabel: t("移除{name}", { name: itemLabel(index + 1) }),
      onRemove: () => { keys.remove(index); onChange(value.filter((_, current) => current !== index)); },
      reorderLabel: t("拖动调整{name}", { name: itemLabel(index + 1) })
    };
  });
  return <EditableFieldList
    label={path || t("结构列表")}
    title={null}
    rows={rows}
    valueColumn={false}
    defaultOpen={false}
    addLabel={addLabel}
    onAdd={() => { keys.append(); onChange([...value, { type: "string" }]); }}
    onReorder={move}
  />;
}

function SchemaMapEditor({ value, onChange, definition, path, depth }: {
  value: Record<string, unknown>; onChange: (value: Record<string, unknown>) => void; definition: ConfigurationField; path: string; depth: number;
}) {
  const [ids, setIDs] = useState<Record<string, string>>({});
  const [draftIDs, setDraftIDs] = useState<Set<string>>(() => new Set());
  const rowID = (key: string) => ids[key] ?? `${path}.${key}`;
  function rename(from: string, to: string) {
    if (from === to) return;
    const currentID = rowID(from);
    setIDs(current => {
      const next = { ...current };
      delete next[from];
      next[to] = currentID;
      return next;
    });
    onChange(Object.fromEntries(Object.entries(value).map(([name, item]) => [name === from ? to : name, item])));
  }
  const rows: EditableFieldRow[] = Object.entries(value).map(([key, item]) => {
    const schema = isSchemaObject(item) ? item : { type: "string" };
    const id = rowID(key);
    const type = schemaTypeName(schema);
    return {
      id,
      nameText: `${path}.${key}`,
      name: <InlineFieldName value={key} hideLabel draft={draftIDs.has(id)} validate={next => next !== key && Object.hasOwn(value, next) ? t("字段名不能为空、重复或使用内置保留名称。") : ""} onCommit={next => rename(key, next)} />,
      headerMeta: <><code className="schema-badge schema-type-badge">{type}</code>{schemaChildCountMeta(schema)}</>,
      content: <SchemaEditor value={schema} onChange={next => onChange({ ...value, [key]: next })} definition={definition} path={`${path}.${key}`} depth={depth + 1} />,
      defaultOpen: false,
      dataAttributes: { "data-schema-field-bubble": "true", "data-schema-field-type": type, "data-schema-depth": depth },
      removeLabel: t("移除结构 {name}", { name: key }),
      onRemove: () => onChange(Object.fromEntries(Object.entries(value).filter(([name]) => name !== key)))
    };
  });
  function add() {
    const name = uniqueFieldName("definition", candidate => Object.hasOwn(value, candidate));
    const id = crypto.randomUUID();
    setIDs(current => ({ ...current, [name]: id }));
    setDraftIDs(current => new Set(current).add(id));
    onChange({ ...value, [name]: { type: "string" } });
  }
  return <EditableFieldList label={path || t("结构定义")} title={null} rows={rows} valueColumn={false} defaultOpen={false} addLabel={t("添加结构")} onAdd={add} />;
}

function uniqueFieldName(base: string, exists: (name: string) => boolean) {
  if (!exists(base)) return base;
  for (let index = 2; ; index += 1) {
    const candidate = `${base}_${index}`;
    if (!exists(candidate)) return candidate;
  }
}

export function ObjectFieldList({ value, onChange, definition, path, depth = 0, extraRows = [], reservedNames = [], title }: {
  value: Record<string, unknown>; onChange: (value: unknown) => void; definition: ConfigurationField; path: string; depth?: number; extraRows?: EditableFieldRow[]; reservedNames?: string[]; title?: string | null;
}) {
  const fields = typeof definition.fields === "function" ? definition.fields(value) : definition.fields ?? {};
  const entries = Object.entries(value);
  const [ids, setIDs] = useState<Record<string, string>>({});
  const rowID = (key: string) => ids[key] ?? `${path}.${key}`;
  const update = (key: string, next: unknown) => onChange(fields[key]?.onValueChange ? fields[key].onValueChange!(value, next) : { ...value, [key]: next });
  const rows: EditableFieldRow[] = entries.map(([key, item]) => {
    const descriptor = { defaultExpanded: true, ...fields[key] ?? definition.additional };
    const label = fields[key]?.label ? t(fields[key].label!) : key;
    const name = `${path}.${key}`, type = valueKind(item), complex = type === "object" || type === "array";
    const editor = <StructuredValueEditor value={item} definition={descriptor} path={name} depth={depth + 1} title={null} onChange={next => update(key, next)} />;
    return {
      id: rowID(key),
      nameText: name,
      name: fields[key] ? <div className="help-heading"><span className="configuration-label">{label}</span>{descriptor.hint ? <HelpTooltip label={label}>{t(descriptor.hint)}</HelpTooltip> : null}</div> : <InlineFieldName value={key} hideLabel validate={next => (next !== key && (Object.hasOwn(value, next) || Object.hasOwn(fields, next))) || reservedNames.includes(next) ? t("字段名不能为空、重复或使用内置保留名称。") : ""} onCommit={next => {
        setIDs({ ...ids, [next]: rowID(key) }); onChange(Object.fromEntries(entries.map(([name, item]) => [name === key ? next : name, item])));
      }} />,
      value: <>{!descriptor.fixed && !descriptor.readOnly ? <LibrarySelect ariaLabel={t("{name}的值类型", { name })} value={type} onChange={next => update(key, emptyValue(next as ValueKind))} options={kinds.map(kind => ({ value: kind, label: kindLabel(kind) }))} /> : null}{complex ? <span className="field-list-preview">{t("{count} 项", { count: type === "array" ? (item as unknown[]).length : Object.keys(item as object).length })}</span> : editor}</>,
      details: complex ? editor : undefined,
      removeLabel: t("移除 {name}", { name }),
      onRemove: descriptor.removable === false || descriptor.readOnly ? undefined : () => onChange(Object.fromEntries(entries.filter(([name]) => name !== key)))
    };
  });
  rows.push(...extraRows);
  const addField = () => {
    const name = uniqueFieldName("field", next => Object.hasOwn(value, next) || Object.hasOwn(fields, next) || reservedNames.includes(next));
    const descriptor = fields[name] ?? definition.additional;
    setIDs({ ...ids, [name]: crypto.randomUUID() });
    onChange({ ...value, [name]: structuredClone(descriptor?.initial ?? emptyValue(descriptor?.type ?? "string")) });
  };
  return <div className="configuration-object-fields" data-configuration-object-fields="bubble" data-configuration-depth={depth}>
    <EditableFieldList label={path || t("配置字段")} title={title} rows={rows} className="configuration-field-list" addLabel={t("添加字段")} onAdd={definition.closed ? undefined : addField} />
  </div>;
}

function ArrayFields({ value, onChange, definition, path, depth, title }: {
  value: unknown[]; onChange: (value: unknown) => void; definition: ConfigurationField; path: string; depth: number; title?: string | null;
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
  const rows = value.map((item, index): EditableFieldRow => {
    const descriptor = { defaultExpanded: true, ...definition.item };
    const name = `${path}[${index}]`, kind = valueKind(item), complex = kind === "object" || kind === "array";
    const change = (next: unknown) => onChange(value.map((old, current) => current === index ? next : old));
    const editor = <StructuredValueEditor value={item} path={name} definition={descriptor} depth={depth + 1} title={null} onChange={change} />;
    return {
      id: keys.ids[index],
      nameText: name,
      name: <span>{t("第 {index} 项", { index: index + 1 })}</span>,
      value: <>{!descriptor.fixed ? <LibrarySelect ariaLabel={t("{name}的值类型", { name })} value={kind} onChange={next => { setType(next as ValueKind); change(emptyValue(next as ValueKind)); }} options={kinds.map(kind => ({ value: kind, label: kindLabel(kind) }))} /> : null}{complex ? <span className="field-list-preview">{t("{count} 项", { count: kind === "array" ? (item as unknown[]).length : Object.keys(item as object).length })}</span> : editor}</>,
      details: complex ? editor : undefined,
      onRemove: descriptor.removable !== false ? () => { keys.remove(index); onChange(value.filter((_, current) => current !== index)); } : undefined,
      removeLabel: t("移除 {name}", { name }),
      reorderLabel: t("拖动调整 {name}", { name })
    };
  });
  return <div className="configuration-array-fields" data-configuration-array-fields="bubble" data-configuration-depth={depth}>
    <EditableFieldList label={path || t("列表")} title={title} rows={rows} className="configuration-array-list" addLabel={t("添加条目")} onAdd={() => append(structuredClone(definition.item?.initial ?? emptyValue(type)))} onReorder={move} />
  </div>;
}

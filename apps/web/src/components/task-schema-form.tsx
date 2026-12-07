import { Checkbox, Input, Textarea } from "./shenlan-controls";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { Button, InlineError } from "../ui";
import { ContentDisclosure } from "./content-disclosure";
import { EditableFieldList, InlineFieldName, useFieldListKeys, type EditableFieldRow } from "./editable-field-list";
import { LibrarySelect } from "./library-controls";

type SchemaObject = Record<string, unknown>;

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

const coreSchemaKeys = new Set([
  "type", "title", "description", "x-unit", "properties", "required", "items", "enum"
]);
const structuralSchemaKeys = new Set(["properties", "required", "items"]);
const arrayRuleKeys = new Set(["minItems", "maxItems", "uniqueItems"]);
const constraintDefinitions: Record<string, { label: string; kind: "text" | "number" | "boolean" }> = {
  format: { label: "格式", kind: "text" },
  pattern: { label: "匹配表达式", kind: "text" },
  minimum: { label: "最小值", kind: "number" },
  maximum: { label: "最大值", kind: "number" },
  minLength: { label: "最小长度", kind: "number" },
  maxLength: { label: "最大长度", kind: "number" },
  minItems: { label: "最小项数", kind: "number" },
  maxItems: { label: "最大项数", kind: "number" },
  uniqueItems: { label: "条目唯一", kind: "boolean" },
  additionalProperties: { label: "允许额外字段", kind: "boolean" },
  default: { label: "默认值", kind: "text" },
  $ref: { label: "结构引用", kind: "text" }
};

function isSchemaObject(value: unknown): value is SchemaObject {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function schemaTypeName(schema: SchemaObject) {
  if (Array.isArray(schema.type)) return schema.type.filter(item => typeof item === "string").join(" | ");
  if (typeof schema.type === "string" && schema.type) return schema.type;
  if (schema.$ref) return "$ref";
  if (isSchemaObject(schema.properties)) return "object";
  if (Object.hasOwn(schema, "items")) return "array";
  if (Array.isArray(schema.enum)) return "string";
  return "";
}

function schemaChildCount(schema: SchemaObject) {
  return isSchemaObject(schema.properties) ? Object.keys(schema.properties).length : 0;
}

function uniqueFieldName(base: string, exists: (name: string) => boolean) {
  if (!exists(base)) return base;
  for (let index = 2; ; index += 1) {
    const candidate = `${base}_${index}`;
    if (!exists(candidate)) return candidate;
  }
}

function requiredNamesFor(schema: SchemaObject) {
  return Array.isArray(schema.required)
    ? schema.required.filter((name): name is string => typeof name === "string")
    : [];
}

function updateSchemaKey(schema: SchemaObject, key: string, value: unknown) {
  const next = { ...schema };
  if (value === undefined) delete next[key];
  else next[key] = value;
  return next;
}

function updateProperties(schema: SchemaObject, properties: Record<string, unknown>) {
  const next = { ...schema };
  if (Object.keys(properties).length) next.properties = properties;
  else delete next.properties;
  return next;
}

function updateRequired(schema: SchemaObject, required: string[]) {
  const next = { ...schema };
  if (required.length) next.required = required;
  else delete next.required;
  return next;
}

function reorderObject<T>(value: Record<string, T>, from: number, to: number) {
  const entries = Object.entries(value);
  const [item] = entries.splice(from, 1);
  entries.splice(to, 0, item);
  return Object.fromEntries(entries);
}

function constraintInitial(kind: "text" | "number" | "boolean") {
  if (kind === "boolean") return false;
  if (kind === "number") return 0;
  return "";
}

function constraintValueText(value: unknown) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function parseConstraintValue(value: unknown, text: string) {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  if (typeof value === "number") {
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) throw new Error(t("请输入有效数字。"));
    return parsed;
  }
  if (typeof value === "boolean") {
    if (trimmed !== "true" && trimmed !== "false") throw new Error(t("请输入 true 或 false。"));
    return trimmed === "true";
  }
  if (value !== null && typeof value === "object") return JSON.parse(trimmed);
  return text;
}

function TaskSchemaConstraintEditor({ name, schema, onChange }: {
  name: string;
  schema: SchemaObject;
  onChange: (value: unknown) => void;
}) {
  const definition = constraintDefinitions[name];
  const value = schema[name];
  const label = definition ? t(definition.label) : name;
  const [draft, setDraft] = useState(() => constraintValueText(value));
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft(constraintValueText(value));
    setError("");
  }, [value]);

  if (definition?.kind === "boolean" || typeof value === "boolean") {
    return <Checkbox
      aria-label={label}
      checked={value === true}
      onCheckedChange={checked => onChange(checked)}
    >
      <span>{label}</span>
    </Checkbox>;
  }

  if (definition?.kind === "number" || typeof value === "number") {
    return <Input
      aria-label={label}
      type="number"
      value={typeof value === "number" ? value : ""}
      onChange={event => onChange(event.target.value === "" ? undefined : Number(event.target.value))}
    />;
  }

  if (value !== null && typeof value === "object") {
    const commit = () => {
      try {
        onChange(parseConstraintValue(value, draft));
        setError("");
      } catch {
        setError(t("请输入有效的 JSON。"));
      }
    };
    return <div className="task-schema-constraint-json">
      <Textarea
        aria-label={label}
        aria-invalid={error ? "true" : undefined}
        rows={3}
        value={draft}
        onChange={event => setDraft(event.target.value)}
        onBlur={commit}
      />
      {error ? <InlineError>{error}</InlineError> : null}
    </div>;
  }

  return <Input
    aria-label={label}
    value={draft}
    onChange={event => {
      setDraft(event.target.value);
      onChange(event.target.value === "" ? undefined : event.target.value);
    }}
  />;
}
function TaskSchemaAdvanced({ schema, onChange }: {
  schema: SchemaObject;
  onChange: (next: SchemaObject) => void;
}) {
  const [adding, setAdding] = useState(false);
  const existingKeys = Object.keys(schema).filter(key => !coreSchemaKeys.has(key) && !structuralSchemaKeys.has(key) && !arrayRuleKeys.has(key));
  const availableKeys = Object.keys(constraintDefinitions).filter(key => !arrayRuleKeys.has(key) && !Object.hasOwn(schema, key));

  function addConstraint(key: string) {
    if (!key) return;
    const definition = constraintDefinitions[key];
    onChange(updateSchemaKey(schema, key, constraintInitial(definition.kind)));
    setAdding(false);
  }

  if (existingKeys.length === 0) {
    if (!adding) {
      return <div className="task-schema-advanced-trigger">
        <Button type="button" variant="quiet" size="sm" iconStart={<Plus size={14} aria-hidden="true" />} onClick={() => setAdding(true)}>{t("添加高级约束")}</Button>
      </div>;
    }
    return <div className="task-schema-advanced task-schema-advanced-add" data-task-schema-advanced-add>
      <LibrarySelect
        ariaLabel={t("添加高级约束")}
        value=""
        onChange={addConstraint}
        options={[{ value: "", label: t("选择约束") }, ...availableKeys.map(key => ({ value: key, label: t(constraintDefinitions[key].label) }))]}
      />
      <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>{t("取消")}</Button>
    </div>;
  }

  return <ContentDisclosure
    defaultOpen={false}
    headingLevel={5}
    triggerMode="title"
    validate={false}
    title={t("高级约束")}
    data-task-schema-advanced
  >
    <div className="task-schema-advanced">
      {existingKeys.map(key => {
        const label = constraintDefinitions[key] ? t(constraintDefinitions[key].label) : key;
        return <div className="task-schema-constraint-row" key={key} data-task-schema-constraint={key}>
          <div className="task-schema-constraint-control">
            <TaskSchemaConstraintEditor name={key} schema={schema} onChange={next => onChange(updateSchemaKey(schema, key, next))} />
          </div>
          <Button type="button" variant="ghost" size="sm" aria-label={t("移除 {name}", { name: label })} title={t("移除 {name}", { name: label })} onClick={() => onChange(updateSchemaKey(schema, key, undefined))} iconStart={<Trash2 size={14} aria-hidden="true" />} />
        </div>;
      })}
      {availableKeys.length > 0 ? <div className="task-schema-constraint-add">
        <span className="task-schema-constraint-label">{t("添加高级约束")}</span>
        <LibrarySelect
          ariaLabel={t("添加高级约束")}
          value=""
          onChange={addConstraint}
          options={[{ value: "", label: t("选择约束") }, ...availableKeys.map(key => ({ value: key, label: t(constraintDefinitions[key].label) }))]}
        />
      </div> : null}
    </div>
  </ContentDisclosure>;
}

type EnumValueKind = "string" | "number" | "integer" | "boolean";

function enumValueKind(schema: SchemaObject): EnumValueKind {
  const type = schemaTypeName(schema);
  return type === "number" || type === "integer" || type === "boolean" ? type : "string";
}

function enumValueText(value: unknown) {
  if (value === null) return "null";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function enumValuesEqual(left: unknown, right: unknown) {
  return Object.is(left, right) || JSON.stringify(left) === JSON.stringify(right);
}

function parseEnumValue(kind: EnumValueKind, text: string) {
  if (kind === "string") return text;
  if (kind === "boolean") {
    if (text === "true") return true;
    if (text === "false") return false;
    throw new Error(t("请选择 true 或 false。"));
  }
  const trimmed = text.trim();
  const parsed = Number(trimmed);
  if (!trimmed || !Number.isFinite(parsed)) throw new Error(t("请输入有效数字。"));
  if (kind === "integer" && !Number.isInteger(parsed)) throw new Error(t("请输入有效整数。"));
  return parsed;
}

function nextEnumValue(kind: EnumValueKind, values: unknown[]) {
  if (kind === "boolean") {
    if (!values.some(value => value === true)) return true;
    return false;
  }
  if (kind === "number" || kind === "integer") {
    for (let candidate = 0; ; candidate += 1) {
      if (!values.some(value => enumValuesEqual(value, candidate))) return candidate;
    }
  }
  if (!values.some(value => value === "")) return "";
  for (let index = 1; ; index += 1) {
    const candidate = index === 1 ? "value" : `value_${index}`;
    if (!values.some(value => value === candidate)) return candidate;
  }
}

function TaskSchemaEnumValueRow({ kind, value, index, onChange, onRemove }: {
  kind: EnumValueKind;
  value: unknown;
  index: number;
  onChange: (value: unknown) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState(() => enumValueText(value));
  const [error, setError] = useState("");
  useEffect(() => {
    setDraft(enumValueText(value));
    setError("");
  }, [kind, value]);

  const label = t("枚举值 {index}", { index: index + 1 });
  const remove = <Button
    type="button"
    variant="ghost"
    size="sm"
    aria-label={t("移除枚举值 {index}", { index: index + 1 })}
    title={t("移除枚举值 {index}", { index: index + 1 })}
    onClick={onRemove}
    iconStart={<Trash2 size={14} aria-hidden="true" />}
  />;

  if (kind === "boolean") {
    return <div className="task-schema-enum-row">
      <LibrarySelect
        ariaLabel={label}
        value={value === true ? "true" : "false"}
        onChange={next => onChange(next === "true")}
        options={[
          { value: "true", label: "true" },
          { value: "false", label: "false" }
        ]}
      />
      {remove}
    </div>;
  }

  function commit() {
    if (kind === "string") return;
    try {
      const next = parseEnumValue(kind, draft);
      setError("");
      if (!enumValuesEqual(next, value)) onChange(next);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("请输入有效的枚举值。"));
    }
  }

  return <div className="task-schema-enum-row">
    <div className="task-schema-enum-control">
      <Input
        aria-label={label}
        aria-invalid={error ? "true" : undefined}
        type={kind === "string" ? "text" : "number"}
        step={kind === "integer" ? 1 : "any"}
        value={draft}
        onChange={event => {
          setDraft(event.target.value);
          setError("");
          if (kind === "string") onChange(event.target.value);
        }}
        onBlur={commit}
        onKeyDown={event => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          commit();
        }}
      />
      {error ? <InlineError>{error}</InlineError> : null}
    </div>
    {remove}
  </div>;
}

function TaskSchemaEnumEditor({ schema, onChange, path }: {
  schema: SchemaObject;
  onChange: (next: SchemaObject) => void;
  path: string;
}) {
  const kind = enumValueKind(schema);
  const values = Array.isArray(schema.enum) ? schema.enum : [];
  const update = (next: unknown[]) => onChange(updateSchemaKey(schema, "enum", next.length ? next : undefined));
  const canAdd = kind !== "boolean" || !(values.includes(true) && values.includes(false));
  const addValue = () => {
    if (!canAdd) return;
    update([...values, nextEnumValue(kind, values)]);
  };

  if (!Array.isArray(schema.enum)) {
    return <div className="task-schema-enum-trigger" data-task-schema-enum>
      <Button type="button" variant="quiet" size="sm" disabled={!canAdd} iconStart={<Plus size={14} aria-hidden="true" />} onClick={addValue}>{t("添加枚举值")}</Button>
    </div>;
  }

  return <section className="task-schema-section" data-task-schema-enum>
    <div className="task-schema-section-heading">
      <div>
        <h5>{t("枚举值")}</h5>
        <p>{t("枚举值使用独立的普通输入行编辑，并自动保持与字段类型一致。")}</p>
      </div>
      <Button type="button" variant="quiet" size="sm" disabled={!canAdd} iconStart={<Plus size={14} aria-hidden="true" />} onClick={addValue}>{t("添加枚举值")}</Button>
    </div>
    {values.length > 0 ? <div className="task-schema-enum-list">
      {values.map((value, index) => <TaskSchemaEnumValueRow
        key={`${path}.enum.${index}`}
        kind={kind}
        value={value}
        index={index}
        onChange={next => update(values.map((old, current) => current === index ? next : old))}
        onRemove={() => update(values.filter((_, current) => current !== index))}
      />)}
    </div> : null}
  </section>;
}

function TaskSchemaArrayRules({ schema, onChange }: {
  schema: SchemaObject;
  onChange: (next: SchemaObject) => void;
}) {
  const update = (key: string, value: unknown) => onChange(updateSchemaKey(schema, key, value));
  return <section className="task-schema-section" data-task-schema-array-rules>
    <div className="task-schema-section-heading">
      <div>
        <h5>{t("列表规则")}</h5>
        <p>{t("设置列表长度和条目唯一性。")}</p>
      </div>
    </div>
    <div className="task-schema-array-rules">
      <label className="task-schema-inline-field">
        <span>{t("最小项数")}</span>
        <Input type="number" aria-label={t("最小项数")} value={typeof schema.minItems === "number" ? schema.minItems : ""} onChange={event => update("minItems", event.target.value === "" ? undefined : Number(event.target.value))} />
      </label>
      <label className="task-schema-inline-field">
        <span>{t("最大项数")}</span>
        <Input type="number" aria-label={t("最大项数")} value={typeof schema.maxItems === "number" ? schema.maxItems : ""} onChange={event => update("maxItems", event.target.value === "" ? undefined : Number(event.target.value))} />
      </label>
      <div className="task-schema-inline-check">
        <Checkbox aria-label={t("条目唯一")} checked={schema.uniqueItems === true} onCheckedChange={checked => update("uniqueItems", checked)}><span>{t("条目唯一")}</span></Checkbox>
      </div>
    </div>
  </section>;
}

function TaskSchemaNestedBubble({ title, value, onChange, path, depth, dataKey }: {
  title: string;
  value: unknown;
  onChange: (next: SchemaObject) => void;
  path: string;
  depth: number;
  dataKey: string;
}) {
  const schema = isSchemaObject(value) ? value : {};
  const type = schemaTypeName(schema) || t("未指定");
  return <ContentDisclosure
    className="task-schema-nested-bubble"
    defaultOpen={false}
    headingLevel={5}
    triggerMode="title"
    validate={false}
    title={<span>{title}<code className="schema-badge schema-type-badge">{type}</code></span>}
    data-task-schema-nested={dataKey}
  >
    <TaskSchemaForm value={schema} onChange={onChange} path={path} depth={depth + 1} />
  </ContentDisclosure>;
}

function TaskSchemaPropertyForm({ name, schema, required, onChange, onRequiredChange, path, depth }: {
  name: string;
  schema: SchemaObject;
  required: boolean;
  onChange: (next: SchemaObject) => void;
  onRequiredChange: (required: boolean) => void;
  path: string;
  depth: number;
}) {
  return <div className="task-schema-property-form" data-task-schema-property-form>
    <div className="task-schema-required-control">
      <Checkbox
        aria-label={t("{name}为必填字段", { name })}
        checked={required}
        onCheckedChange={onRequiredChange}
      ><span>{t("必填字段")}</span></Checkbox>
    </div>
    <TaskSchemaForm value={schema} onChange={onChange} path={path} depth={depth + 1} />
  </div>;
}

function TaskSchemaPropertyList({ schema, onChange, path, depth, addLabel, draftFirstField, onFirstFieldCommitted }: {
  schema: SchemaObject;
  onChange: (next: SchemaObject) => void;
  path: string;
  depth: number;
  addLabel?: string;
  draftFirstField: boolean;
  onFirstFieldCommitted: () => void;
}) {
  const properties = isSchemaObject(schema.properties) ? schema.properties : {};
  const requiredNames = requiredNamesFor(schema);
  const keys = useFieldListKeys(Object.keys(properties).length);
  const propertyPath = (name: string) => `${path}.properties.${name}`;
  const currentEntries = Object.entries(properties);

  function update(nextProperties: Record<string, unknown>) {
    onChange(updateProperties(schema, nextProperties));
  }

  function rename(from: string, to: string) {
    if (from === to) return;
    const nextProperties = Object.fromEntries(currentEntries.map(([name, value]) => [name === from ? to : name, value]));
    const nextRequired = requiredNames.map(name => name === from ? to : name);
    const next = updateProperties(schema, nextProperties);
    onChange(updateRequired(next, nextRequired));
  }

  function remove(name: string) {
    const index = currentEntries.findIndex(([key]) => key === name);
    const nextProperties = Object.fromEntries(currentEntries.filter(([key]) => key !== name));
    const nextRequired = requiredNames.filter(key => key !== name);
    if (index >= 0) keys.remove(index);
    if (index === 0) onFirstFieldCommitted();
    onChange(updateRequired(updateProperties(schema, nextProperties), nextRequired));
  }

  function move(from: number, to: number) {
    const nextProperties = reorderObject(properties, from, to);
    const nextRequired = Object.keys(nextProperties).filter(key => requiredNames.includes(key));
    keys.move(from, to);
    const next = updateProperties(schema, nextProperties);
    onChange(nextRequired.length ? updateRequired(next, nextRequired) : updateRequired(next, []));
  }

  function add() {
    const name = uniqueFieldName("field", candidate => Object.hasOwn(properties, candidate) || requiredNames.includes(candidate));
    keys.append();
    update({ ...properties, [name]: { type: "string" } });
  }

  function toggleRequired(name: string, checked: boolean) {
    const next = new Set(requiredNames);
    if (checked) next.add(name);
    else next.delete(name);
    onChange(updateRequired(schema, Array.from(next)));
  }

  const rows: EditableFieldRow[] = currentEntries.map(([name, value], index) => {
    const propertySchema = isSchemaObject(value) ? value : { type: "string" };
    const type = schemaTypeName(propertySchema) || t("未指定");
    const required = requiredNames.includes(name);
    const title = typeof propertySchema.title === "string" && propertySchema.title.trim() ? propertySchema.title : "";
    return {
      id: keys.ids[index],
      nameText: propertyPath(name),
      name: <div className="task-schema-property-name">
        {title ? <span className="task-schema-property-title">{title}</span> : null}
        <InlineFieldName
          value={name}
          hideLabel
          validate={next => next !== name && (Object.hasOwn(properties, next) || requiredNames.includes(next))
            ? t("字段名不能为空、重复或使用内置保留名称。")
            : ""}
          onCommit={next => {
            if (index === 0 && draftFirstField) onFirstFieldCommitted();
            rename(name, next);
          }}
        />
      </div>,
      headerMeta: <>
        <code className="schema-badge schema-type-badge">{type}</code>
        <span className={`schema-badge ${required ? "schema-required-badge" : "schema-optional-badge"}`}>{required ? t("必填") : t("可选")}</span>
        {schemaChildCount(propertySchema) > 0 ? <span className="schema-child-count">{t("{count} 个字段", { count: schemaChildCount(propertySchema) })}</span> : null}
      </>,
      content: <TaskSchemaPropertyForm
        name={name}
        schema={propertySchema}
        required={required}
        onChange={next => update({ ...properties, [name]: next })}
        onRequiredChange={checked => toggleRequired(name, checked)}
        path={propertyPath(name)}
        depth={depth}
      />,
      defaultOpen: false,
      draft: draftFirstField && index === 0,
      dataAttributes: {
        "data-task-schema-field-bubble": "true",
        "data-schema-field-bubble": "true",
        "data-schema-field-type": type,
        "data-schema-field-required": required ? "true" : "false",
        "data-schema-depth": depth
      },
      removeLabel: t("移除字段 {name}", { name }),
      onRemove: () => remove(name),
      reorderLabel: t("拖动调整{name}", { name })
    };
  });

  return <div className="task-schema-property-list" data-task-schema-properties data-configuration-item-count={currentEntries.length}>
    <EditableFieldList
      label={`${path}.properties`}
      title={null}
      rows={rows}
      className="task-schema-field-list"
      valueColumn={false}
      defaultOpen={false}
      addLabel={currentEntries.length === 0 ? (addLabel ?? t("添加第一个字段")) : t("添加字段")}
      onAdd={add}
      onReorder={move}
    />
  </div>;
}

export function TaskSchemaForm({ value, onChange, path, depth = 0, emptyMessage, addLabel }: {
  value: unknown;
  onChange: (next: SchemaObject) => void;
  path: string;
  depth?: number;
  emptyMessage?: string;
  addLabel?: string;
}) {
  const schema = isSchemaObject(value) ? value : {};
  const type = schemaTypeName(schema);
  const explicitType = typeof schema.type === "string" ? schema.type : undefined;
  const hasSchema = Object.keys(schema).length > 0;
  const isObject = explicitType ? explicitType === "object" : isSchemaObject(schema.properties);
  const isArray = explicitType ? explicitType === "array" : Object.hasOwn(schema, "items");
  const [draftFirstField, setDraftFirstField] = useState(false);
  const formRoot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!draftFirstField) return;
    const focusFirstField = () => {
      const input = formRoot.current?.querySelector<HTMLInputElement>(
        '[data-task-schema-field-bubble] .field-list-name input'
      );
      if (!input) return false;
      input.focus({ preventScroll: true });
      return true;
    };
    if (focusFirstField()) return;
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        focusFirstField();
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [draftFirstField]);
  const fields = isObject ? <section className="task-schema-section" data-task-schema-object>
    <div className="task-schema-section-heading">
      <div>
        <h5>{t("子字段")}</h5>
        <p>{t("每个子字段使用一个独立气泡；可继续展开编辑对象或列表结构。")}</p>
      </div>
    </div>
    <TaskSchemaPropertyList
      schema={schema}
      onChange={onChange}
      path={path}
      depth={depth}
      addLabel={addLabel}
      draftFirstField={draftFirstField}
      onFirstFieldCommitted={() => setDraftFirstField(false)}
    />
  </section> : null;

  if (!hasSchema) {
    return <div className="task-schema-form task-schema-form-empty" data-task-schema-form data-schema-depth={depth}>
      <div className="task-schema-empty">
        <span>{emptyMessage ?? t("尚未配置此字段。")}</span>
        <Button
          type="button"
          variant="quiet"
          size="sm"
          iconStart={<Plus size={14} aria-hidden="true" />}
          onClick={() => {
            const name = uniqueFieldName("field", candidate => Object.hasOwn({}, candidate));
            setDraftFirstField(true);
            onChange({ type: "object", properties: { [name]: { type: "string" } } });
          }}
        >{addLabel ?? t("添加第一个字段")}</Button>
      </div>
    </div>;
  }

  return <div ref={formRoot} className="task-schema-form" data-task-schema-form data-schema-depth={depth}>
    <div className="task-schema-meta">
      <label className="task-schema-field" data-task-schema-field="type">
        <span>{t("数据类型")}</span>
        <LibrarySelect
          ariaLabel={t("{name}的数据类型", { name: path })}
          value={type}
          onChange={next => onChange(updateSchemaKey(schema, "type", next || undefined))}
          options={[{ value: "", label: t("未指定") }, ...schemaTypeOptions.map(option => ({ value: option, label: `${t(schemaTypeLabels[option])} · ${option}` }))]}
        />
      </label>
      <label className="task-schema-field" data-task-schema-field="title">
        <span>{t("标题")}</span>
        <Input aria-label={t("{name}的标题", { name: path })} value={typeof schema.title === "string" ? schema.title : ""} placeholder={t("可选，用于向使用者说明字段含义")} onChange={event => onChange(updateSchemaKey(schema, "title", event.target.value || undefined))} />
      </label>
      <label className="task-schema-field" data-task-schema-field="unit">
        <span>{t("单位")}</span>
        <Input aria-label={t("{name}的单位", { name: path })} value={typeof schema["x-unit"] === "string" ? schema["x-unit"] : ""} placeholder={t("例如 token、秒、条")} onChange={event => onChange(updateSchemaKey(schema, "x-unit", event.target.value || undefined))} />
      </label>
      <label className="task-schema-field task-schema-field-wide" data-task-schema-field="description">
        <span>{t("说明")}</span>
        <Textarea aria-label={t("{name}的说明", { name: path })} value={typeof schema.description === "string" ? schema.description : ""} placeholder={t("可选，说明字段的用途、格式或示例")} onChange={event => onChange(updateSchemaKey(schema, "description", event.target.value || undefined))} />
      </label>
    </div>

    {fields}

    {isArray ? <section className="task-schema-section" data-task-schema-array>
      <div className="task-schema-section-heading">
        <div>
          <h5>{t("条目结构")}</h5>
          <p>{t("列表中的每一项都遵循这个结构。")}</p>
        </div>
      </div>
      {isSchemaObject(schema.items) ? <TaskSchemaNestedBubble title={t("条目结构")} value={schema.items} onChange={next => onChange(updateSchemaKey(schema, "items", next))} path={`${path}.items`} depth={depth} dataKey="items" /> : <div className="task-schema-empty">
        <span>{t("尚未设置条目结构。")}</span>
        <Button type="button" variant="quiet" size="sm" iconStart={<Plus size={14} aria-hidden="true" />} onClick={() => onChange(updateSchemaKey(schema, "items", { type: "string" }))}>{t("设置条目结构")}</Button>
      </div>}
      <TaskSchemaArrayRules schema={schema} onChange={onChange} />
    </section> : null}

    {!isObject && !isArray && type !== "null" ? <TaskSchemaEnumEditor schema={schema} onChange={onChange} path={path} /> : null}

    <TaskSchemaAdvanced schema={schema} onChange={onChange} />
  </div>;
}
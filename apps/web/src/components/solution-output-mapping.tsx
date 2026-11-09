import { HelpTooltip } from "./help-tooltip";
import { Checkbox } from "@heroui/react";
import { t } from "../i18n";
import { objectValue } from "../planEditing";
import { Input } from "./ui/input";
import { LibrarySelect } from "./library-controls";
import { StructuredValueEditor } from "./configuration-editor";
import { EditableFieldList, useFieldListKeys } from "./editable-field-list";

function fields(schema: Record<string, unknown>, prefix = ""): Array<{ value: string; label: string }> {
  return Object.entries(objectValue(schema.properties)).flatMap(([key, raw]) => {
    const field = objectValue(raw), path = prefix ? `${prefix}.${key}` : key;
    return field.type === "object" ? fields(field, path) : [{ value: path, label: `${String(field.title || key)} · ${path}` }];
  });
}
function flatten(value: Record<string, unknown>, prefix = ""): Array<[string, unknown]> {
  return Object.entries(value).flatMap(([key, item]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return item && typeof item === "object" && !Array.isArray(item) ? flatten(objectValue(item), path) : [[path, item]];
  });
}
function nest(entries: Array<[string, unknown]>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [path, value] of entries) {
    const parts = path.split("."); let target = result;
    for (const part of parts.slice(0, -1)) { if (!target[part] || typeof target[part] !== "object") target[part] = {}; target = target[part] as Record<string, unknown>; }
    target[parts.at(-1)!] = value;
  }
  return result;
}

export function SolutionOutputMapping({ value, onChange, schema }: { value: unknown; onChange: (value: unknown) => void; schema: Record<string, unknown> }) {
  const entries = flatten(objectValue(value)), options = fields(schema);
  const keys = useFieldListKeys(entries.length);
  const update = (index: number, row: [string, unknown]) => onChange(nest(entries.map((old, current) => current === index ? row : old)));
  const available = options.filter(option => !entries.some(([path]) => path === option.value));
  return <section className="metric-definitions parameter-output-mapping">
    <div className="help-heading"><strong>{t("完整输出映射")}</strong><HelpTooltip label={t("完整输出映射")}>{t("从任务中选择每个结果字段，再填写服务响应路径；空配置沿用单字段映射。可选字段缺失时省略，不补零。")}</HelpTooltip></div>
    <EditableFieldList label={t("完整输出映射")} nameLabel={t("任务输出字段")} rows={[
      ...entries.map(([path, expression], index) => ({
        id: keys.ids[index],
        name: <LibrarySelect ariaLabel={t("任务输出字段")} value={path} options={options.some(option => option.value === path) ? options.filter(option => option.value === path || !entries.some(([old]) => old === option.value)) : [...available, { value: path, label: path }]} onChange={next => update(index, [next, expression])} />,
        value: typeof expression === "string" ? <div className="field-list-mapping-value"><Input aria-label={t("服务响应路径或映射表达式")} value={expression.replace(/\s*\|\s*optional\s*$/, "")} onChange={event => update(index, [path, event.target.value + (/\|\s*optional\s*$/.test(expression) ? " | optional" : "")])} /><Checkbox className="parameter-editor-flag" aria-label={t("字段缺失时省略")} isSelected={/\|\s*optional\s*$/.test(expression)} onChange={selected => update(index, [path, expression.replace(/\s*\|\s*optional\s*$/, "") + (selected ? " | optional" : "")])}><Checkbox.Content><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control><span>{t("字段缺失时省略")}</span></Checkbox.Content></Checkbox></div> : t("对象"),
        details: typeof expression === "string" ? undefined : <StructuredValueEditor value={expression} onChange={value => update(index, [path, value])} />,
        removeLabel: t("移除 {name}", { name: path }), onRemove: () => { keys.remove(index); onChange(nest(entries.filter((_, current) => current !== index))); }
      }))
    ]} addLabel={t("添加输出映射")} onAdd={available.length ? () => { keys.append(); onChange(nest([...entries, [available[0].value, "$.response."]])); } : undefined} />
  </section>;
}

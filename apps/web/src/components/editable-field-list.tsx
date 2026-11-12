/* eslint-disable react-refresh/only-export-components */
import { LockKeyhole, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode, type HTMLAttributes } from "react";
import { t } from "../i18n";
import { Button } from "../ui";
import { Input } from "./shenlan-controls";
import { ListAddButton, ListDragHandle, useListReorder } from "./editable-list-controls";

export type EditableFieldRow = {
  id: string;
  name: ReactNode;
  value: ReactNode;
  details?: ReactNode;
  edit?: ReactNode;
  removeLabel?: string;
  onRemove?: () => void;
  reorderLabel?: string;
  reorderable?: boolean;
  draft?: boolean;
};

// Form controls own focus and text keys, independently of the surrounding grid.
const fieldEvents: HTMLAttributes<HTMLDivElement> = {
  onFocus: event => event.stopPropagation(),
  onBlur: event => event.stopPropagation(),
  onKeyDown: event => { if (event.key !== "Escape") event.stopPropagation(); }
};

export function EditableFieldList({ label, rows, nameLabel = t("字段名称"), valueLabel = t("值"), className = "", valueColumn = true, editColumn = false, onAdd, addLabel = t("添加字段"), onReorder }: {
  label: string; rows: EditableFieldRow[]; nameLabel?: string; valueLabel?: string; className?: string; valueColumn?: boolean; editColumn?: boolean;
  onAdd?: () => void; addLabel?: string; onReorder?: (from: number, to: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    const restore = (event: Event) => event.stopPropagation();
    element?.addEventListener("react-aria-focus-scope-restore", restore, true);
    return () => element?.removeEventListener("react-aria-focus-scope-restore", restore, true);
  }, []);
  const dropIndex = useListReorder(root, onReorder);
  function focusAddedRow() {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      const mainRows = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-field-list-main-row]") ?? []).filter(row => row.closest(".editable-field-list") === root.current);
      const target = mainRows.at(-1);
      (target?.querySelector<HTMLElement>('input:not([disabled]), textarea:not([disabled])') ?? target?.querySelector<HTMLElement>('[data-slot="select-trigger"]:not([disabled]), button:not([disabled]):not(.field-list-drag-handle)'))?.focus();
    }));
  }
  function addRow() { onAdd?.(); focusAddedRow(); }
  const reorderEnabled = !!onReorder;
  const columnCount = 1 + Number(reorderEnabled) + Number(valueColumn) + Number(editColumn) + 1;
  return <div ref={root} data-reorder-root data-field-list-label={label} className={`editable-field-list ${className}`} {...fieldEvents}>
    <div className="field-list-scroll">
      <table aria-label={label}>
        <thead>
          <tr>
            {reorderEnabled ? <th className="field-list-reorder"><span className="sr-only">{t("排序")}</span></th> : null}
            <th className="field-list-name">{nameLabel}</th>
            {valueColumn ? <th className="field-list-value">{valueLabel}</th> : null}
            {editColumn ? <th className="field-list-edit">{t("编辑")}</th> : null}
            <th className="field-list-delete">{t("删除")}</th>
          </tr>
        </thead>
        <tbody>{rows.flatMap((row, index) => {
          const canReorder = reorderEnabled && row.reorderable !== false && !row.draft;
          return [
            <tr key={row.id} data-key={row.id} className={`${row.draft ? "field-list-draft" : "field-list-row"}${dropIndex === index ? " field-list-drop-target" : ""}`} data-field-list-main-row data-list-reorder-index={canReorder ? index : undefined}>
              {reorderEnabled ? <td className="field-list-reorder"><div {...fieldEvents}>{canReorder ? <ListDragHandle index={index} label={row.reorderLabel} /> : null}</div></td> : null}
              <td className="field-list-name"><div {...fieldEvents}>{row.name}</div></td>
              {valueColumn ? <td className="field-list-value"><div className="field-list-value-content" {...fieldEvents}>{row.value}</div></td> : null}
              {editColumn ? <td className="field-list-edit"><div {...fieldEvents}>{row.edit}</div></td> : null}
              <td className="field-list-delete"><div {...fieldEvents}>{row.onRemove ? <Button type="button" variant="ghost" className="field-list-remove" aria-label={row.removeLabel ?? t("删除字段")} onClick={row.onRemove}><Trash2 size={14} aria-hidden="true" /></Button> : !row.draft ? <span className="field-list-lock" aria-label={t("内置字段不可删除")}><LockKeyhole size={14} aria-hidden="true" /></span> : null}</div></td>
            </tr>,
            ...(row.details ? [
              <tr key={`${row.id}-details`} className="field-list-detail-row">
                <td colSpan={columnCount} className="field-list-detail"><div {...fieldEvents}>{row.details}</div></td>
              </tr>
            ] : [])
          ];
        })}</tbody>
      </table>
    </div>
    {onAdd ? <ListAddButton label={addLabel} onAdd={addRow} /> : null}
  </div>;
}

export function InlineFieldName({ value, onCommit, validate, draft = false, label = t("字段名称"), placeholder = t("新字段名称") }: {
  value: string; onCommit: (name: string) => void; validate?: (name: string) => string;
  draft?: boolean; label?: string; placeholder?: string;
}) {
  const [text, setText] = useState(value);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const errorID = useId();
  useEffect(() => { setText(value); setError(""); input.current?.setCustomValidity(""); }, [value]);
  useEffect(() => {
    const sync = () => input.current?.setCustomValidity(error);
    sync();
    const frame = window.requestAnimationFrame(sync);
    return () => window.cancelAnimationFrame(frame);
  }, [error]);
  function message(next: string) {
    return draft && next === "" ? "" : !next.trim() ? t("字段名不能为空或重复。") : validate?.(next.trim()) ?? "";
  }
  function commit() {
    const reason = message(text); input.current?.setCustomValidity(reason); setError(reason);
    if (reason || (draft && text === "")) return;
    const next = text.trim(); setText(next);
    if (draft || next !== value) onCommit(next);
  }
  return <div className="field-list-name-editor">
    <Input ref={input} aria-label={label} placeholder={placeholder} value={text} aria-invalid={!!error} aria-describedby={error ? errorID : undefined}
      onChange={event => { const next = event.target.value; const reason = message(next); setText(next); setError(reason); event.target.setCustomValidity(reason); }}
      onBlur={commit} onKeyDown={event => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          event.preventDefault(); event.stopPropagation();
          const table = event.currentTarget.closest("table"), key = event.currentTarget.closest("tr")?.dataset.key;
          commit();
          requestAnimationFrame(() => {
            const row = Array.from(table?.tBodies[0]?.rows ?? []).find(row => row.dataset.key === key);
            row?.querySelector<HTMLInputElement>(".field-list-name input")?.focus();
          });
        }
        if (event.key === "Escape" && text !== value) { event.preventDefault(); event.stopPropagation(); setText(value); setError(""); input.current?.setCustomValidity(""); }
      }} />
    {error ? <span id={errorID} className="workbench-field-error">{error}</span> : null}
  </div>;
}

export function useFieldListKeys(count: number) {
  const [keys, setKeys] = useState(() => Array.from({ length: count }, () => crypto.randomUUID()));
  const ids = Array.from({ length: count }, (_, index) => keys[index] ?? `field-${index}`);
  return {
    ids,
    append: () => setKeys([...ids, crypto.randomUUID()]),
    remove: (index: number) => setKeys(ids.filter((_, current) => current !== index)),
    move: (from: number, to: number) => {
      const next = [...ids];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      setKeys(next);
    }
  };
}

/* eslint-disable react-refresh/only-export-components */
import { SlInlineEdit } from "@shenlan/ui";
import { LockKeyhole, Trash2 } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type HTMLAttributes
} from "react";
import { t } from "../i18n";
import { Button } from "../ui";
import { ContentDisclosure } from "./content-disclosure";
import { ListAddButton, ListDragHandle, useListReorder } from "./editable-list-controls";

export type EditableFieldRow = {
  id: string;
  name: ReactNode;
  nameText?: string;
  value?: ReactNode;
  flag?: ReactNode;
  details?: ReactNode;
  edit?: ReactNode;
  content?: ReactNode;
  defaultOpen?: boolean;
  headerMeta?: ReactNode;
  dataAttributes?: Record<`data-${string}`, string | number | boolean | undefined>;
  removeLabel?: string;
  onRemove?: () => void;
  reorderLabel?: string;
  reorderable?: boolean;
  draft?: boolean;
};

const EditableFieldDraftContext = createContext(false);

// Form controls own focus and text keys, independently of the surrounding grid.
const fieldEvents: HTMLAttributes<HTMLDivElement> = {
  onFocus: event => event.stopPropagation(),
  onBlur: event => event.stopPropagation(),
  onKeyDown: event => { if (event.key !== "Escape") event.stopPropagation(); }
};

export function EditableFieldList({ label, title = label, rows, nameLabel = t("字段名称"), valueLabel = t("值"), flagLabel = t("选项"), detailsLabel = t("详情"), editLabel = t("编辑"), actionLabel = t("操作"), className = "", valueColumn = true, editColumn = false, actionColumn = true, defaultOpen = true, layout = "columns", onAdd, addLabel = t("添加字段"), onReorder }: {
  label: string; title?: string | null; rows: EditableFieldRow[]; nameLabel?: string; valueLabel?: string; flagLabel?: string; detailsLabel?: string; editLabel?: string; actionLabel?: string; className?: string; valueColumn?: boolean; editColumn?: boolean; actionColumn?: boolean; defaultOpen?: boolean;
  layout?: "columns" | "stacked"; onAdd?: () => void; addLabel?: string; onReorder?: (from: number, to: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const pendingAdd = useRef<Set<string> | null>(null);
  const [addedRowIDs, setAddedRowIDs] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const previous = pendingAdd.current;
    if (!previous) return;
    const added = rows.map(row => row.id).filter(id => !previous.has(id));
    if (!added.length) return;
    pendingAdd.current = null;
    setAddedRowIDs(current => new Set([...current, ...added]));
  }, [rows]);
  const dropIndex = useListReorder(root, onReorder);
  function focusAddedRow() {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      const mainRows = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-field-list-main-row]") ?? []).filter(row => row.closest(".editable-field-list") === root.current);
      const target = mainRows.at(-1);
      (target?.querySelector<HTMLElement>('input:not([disabled]), textarea:not([disabled])') ?? target?.querySelector<HTMLElement>('[data-slot="select-trigger"]:not([disabled]), button:not([disabled]):not(.field-list-drag-handle)'))?.focus();
    }));
  }
  function addRow() {
    pendingAdd.current = new Set(rows.map(row => row.id));
    onAdd?.();
    focusAddedRow();
  }
  const reorderEnabled = !!onReorder;
  return <div ref={root} role="group" aria-label={label} data-configuration-item-count={rows.length} data-reorder-root data-field-list-label={label} className={`editable-field-list ${className}`.trim()} {...fieldEvents}>
    {title ? <div className="field-list-title">{title}</div> : null}
    <div className="field-list-bubbles">
      {rows.map((row, index) => {
        const pendingRow = pendingAdd.current ? !pendingAdd.current.has(row.id) : false;
        const draft = row.draft === true || addedRowIDs.has(row.id) || pendingRow;
        const canReorder = reorderEnabled && row.reorderable !== false && !draft;
        const rowName = row.nameText?.trim() || reactNodeText(row.name) || `${nameLabel} ${index + 1}`;
        return <section
          key={row.id}
          className={[
            "field-list-bubble",
            "editor-config-bubble",
            draft ? "field-list-draft" : "field-list-row",
            dropIndex === index ? "field-list-drop-target" : ""
          ].filter(Boolean).join(" ")}
          data-key={row.id}
          data-field-list-main-row
          data-field-list-name-text={rowName}
          data-list-reorder-index={canReorder ? index : undefined}
          {...row.dataAttributes}
        >
          <ContentDisclosure
            defaultOpen={draft || (row.defaultOpen ?? defaultOpen)}
            headingLevel={4}
            validate={false}
            triggerMode="icon"
            expandLabel={t("展开 {name}", { name: rowName })}
            collapseLabel={t("收起 {name}", { name: rowName })}
            leadingActions={reorderEnabled ? <div className="field-list-reorder" {...fieldEvents}>
              {canReorder ? <ListDragHandle index={index} label={row.reorderLabel ?? t("拖动调整 {name}", { name: rowName })} /> : null}
            </div> : null}
            title={<div className="field-list-name" {...fieldEvents} data-field-list-name>
              <div className="field-list-name-main">
                <EditableFieldDraftContext.Provider value={draft}>
                  {row.name}
                </EditableFieldDraftContext.Provider>
              </div>
              {row.headerMeta !== undefined ? <div className="field-list-header-meta">{row.headerMeta}</div> : null}
            </div>}
            actions={actionColumn ? <div className="field-list-actions" {...fieldEvents} aria-label={actionLabel}>
              {row.onRemove ? <Button type="button" variant="ghost" size="md" className="field-list-remove" aria-label={row.removeLabel ?? t("删除字段")} title={row.removeLabel ?? t("删除字段")} onClick={row.onRemove} iconStart={<Trash2 size={14} aria-hidden="true" />} /> : !draft ? <span className="field-list-lock" aria-label={t("内置字段不可删除")}><LockKeyhole size={14} aria-hidden="true" /></span> : null}
            </div> : null}
          >
            <div className={`field-list-body field-list-layout-${layout}`} {...fieldEvents}>
              {row.content !== undefined ? <div className="field-list-content" data-field-list-content>{row.content}</div> : <>
                {valueColumn && row.value !== undefined ? <div className="field-list-field" data-field-list-value>
                  <span className="field-list-field-label">{valueLabel}</span>
                  <div className="field-list-value-content">{row.value}</div>
                </div> : null}
                {row.flag !== undefined ? <div className="field-list-field field-list-flag">
                  <span className="field-list-field-label">{flagLabel}</span>
                  <div className="field-list-field-control">{row.flag}</div>
                </div> : null}
                {editColumn ? <div className="field-list-field field-list-edit">
                  <span className="field-list-field-label">{editLabel}</span>
                  <div className="field-list-field-control">{row.edit ?? null}</div>
                </div> : null}
                {row.details !== undefined ? <div className="field-list-field field-list-detail" data-field-list-detail>
                  <span className="field-list-field-label">{detailsLabel}</span>
                  <div className="field-list-field-control">{row.details}</div>
                </div> : null}
              </>}
            </div>
          </ContentDisclosure>
        </section>;
      })}
    </div>
    {onAdd ? <ListAddButton label={addLabel} onAdd={addRow} /> : null}
  </div>;
}

function reactNodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(reactNodeText).join(" ");
  if (typeof node === "object" && "props" in node) {
    return reactNodeText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return "";
}
export function InlineFieldName({ value, onCommit, validate, draft = false, hideLabel = false, label = t("字段名称"), placeholder = t("新字段名称") }: {
  value: string; onCommit: (name: string) => void; validate?: (name: string) => string;
  draft?: boolean; hideLabel?: boolean; label?: string; placeholder?: string;
}) {
  const listDraft = useContext(EditableFieldDraftContext);
  const rowDraft = draft || listDraft;
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(rowDraft);
  const editor = useRef<HTMLDivElement>(null);
  const canceling = useRef(false);
  useEffect(() => { setError(""); }, [value]);
  useEffect(() => {
    if (rowDraft) setEditing(true);
  }, [rowDraft]);
  useEffect(() => {
    if (editing) canceling.current = false;
  }, [editing]);
  useEffect(() => {
    if (!error || editing) return;
    const frame = window.requestAnimationFrame(() => setEditing(true));
    return () => window.cancelAnimationFrame(frame);
  }, [editing, error]);
  function message(next: string) {
    return draft && next === "" ? "" : !next.trim() ? t("字段名不能为空或重复。") : validate?.(next.trim()) ?? "";
  }
  function commit(text: string) {
    const reason = message(text);
    setError(reason);
    if (reason || (draft && text === "")) return false;
    const next = text.trim();
    if (draft || next !== value) onCommit(next);
    return true;
  }
  return <div
    ref={editor}
    className="field-list-name-editor"
    onKeyDown={event => {
      if (event.key === "Escape" && event.defaultPrevented) { canceling.current = true; event.stopPropagation(); }
    }}
    onBlur={event => {
      if (!editing || !(event.target instanceof HTMLInputElement)) return;
      if (canceling.current) { canceling.current = false; return; }
      const nextTarget = event.relatedTarget;
      if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) return;
      if (commit(event.target.value)) {
        setEditing(false);
        return;
      }
      window.requestAnimationFrame(() => editor.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }));
    }}
    onInputCapture={event => {
      if (!(event.target instanceof HTMLInputElement)) return;
      const input = event.target;
      const reason = message(input.value);
      input.setCustomValidity(reason);
      if (reason) {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
        setError("");
      }
    }}
  >
    <SlInlineEdit
      className={hideLabel ? "field-list-name-editor-compact" : undefined}
      label={label}
      value={value}
      placeholder={placeholder}
      // Project validation owns empty and duplicate messages; the library's
      // required state intercepts before custom validation can run.
      required={false}
      error={error || undefined}
      editing={editing}
      onEditingChange={setEditing}
      onSaveIntent={text => {
        canceling.current = false;
        if (!commit(text)) setEditing(true);
      }}
      onCancelIntent={() => {
        canceling.current = true;
        setError("");
        setEditing(false);
      }}
    />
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


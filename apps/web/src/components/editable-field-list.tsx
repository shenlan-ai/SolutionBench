/* eslint-disable react-refresh/only-export-components */
import { ChevronDown, LockKeyhole, Trash2 } from "lucide-react";
import { flushSync } from "react-dom";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode
} from "react";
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
  summaryLabel?: string;
  removeLabel?: string;
  onRemove?: () => void;
  reorderLabel?: string;
  reorderable?: boolean;
  draft?: boolean;
};

// Form controls own focus and text keys, independently of the surrounding summary.
const fieldEvents: HTMLAttributes<HTMLDivElement> = {
  onFocus: (event) => event.stopPropagation(),
  onBlur: (event) => event.stopPropagation(),
  onKeyDown: (event) => {
    if (event.key !== "Escape") event.stopPropagation();
  }
};

export function EditableFieldList({
  label,
  rows,
  nameLabel = t("字段名称"),
  valueLabel = t("值"),
  className = "",
  valueColumn = true,
  editColumn = false,
  onAdd,
  addLabel = t("添加字段"),
  onReorder
}: {
  label: string;
  rows: EditableFieldRow[];
  nameLabel?: string;
  valueLabel?: string;
  className?: string;
  valueColumn?: boolean;
  editColumn?: boolean;
  onAdd?: () => void;
  addLabel?: string;
  onReorder?: (from: number, to: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const pendingAdd = useRef<Set<string> | null>(null);
  const [addedRowIDs, setAddedRowIDs] = useState<Set<string>>(() => new Set());
  const [openRowIDs, setOpenRowIDs] = useState<Set<string>>(() => new Set());
  const idPrefix = useId();
  const dropIndex = useListReorder(root, onReorder);

  const focusRow = (rowID?: string) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const bubbles = Array.from(
          root.current?.querySelectorAll<HTMLElement>("[data-editable-field-bubble]") ?? []
        ).filter((bubble) => bubble.closest(".editable-field-list") === root.current);
        const target = rowID
          ? bubbles.find((bubble) => bubble.dataset.key === rowID)
          : bubbles.at(-1);
        if (!target) return;
        const primary = target.querySelector<HTMLElement>(
          'input:not([disabled]), textarea:not([disabled]), [data-slot="select-trigger"]:not([disabled])'
        );
        const action = Array.from(target.querySelectorAll<HTMLElement>("button:not([disabled])"))
          .find((button) => !button.closest(".field-list-drag-handle, .field-list-remove, .field-list-expand"));
        (primary ?? action)?.focus({ preventScroll: true });
      });
    });
  };

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const reveal = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const bubbles = Array.from(
        element.querySelectorAll<HTMLElement>("[data-editable-field-bubble]")
      ).filter((bubble) => bubble.contains(target));
      if (!bubbles.length) return;
      flushSync(() => {
        setOpenRowIDs((current) => {
          const next = new Set(current);
          for (const bubble of bubbles) next.add(bubble.dataset.key ?? "");
          return next;
        });
      });
    };
    element.addEventListener("editor:reveal-disclosure", reveal);
    return () => element.removeEventListener("editor:reveal-disclosure", reveal);
  }, []);

  useEffect(() => {
    const previous = pendingAdd.current;
    if (!previous) return;
    const added = rows.map((row) => row.id).filter((id) => !previous.has(id));
    if (!added.length) return;
    pendingAdd.current = null;
    setAddedRowIDs((current) => new Set([...current, ...added]));
    setOpenRowIDs((current) => new Set([...current, ...added]));
    focusRow(added.at(-1));
  }, [rows]);

  const addRow = () => {
    pendingAdd.current = new Set(rows.map((row) => row.id));
    onAdd?.();
  };

  const toggleRow = (rowID: string) => {
    setOpenRowIDs((current) => {
      const next = new Set(current);
      if (next.has(rowID)) next.delete(rowID);
      else next.add(rowID);
      return next;
    });
  };

  const reorderEnabled = !!onReorder;
  const entries = rows.map((row, index) => {
    const draft = row.draft === true || addedRowIDs.has(row.id);
    const canReorder = reorderEnabled && row.reorderable !== false;
    const bodyID = `${idPrefix}-body-${index}`;
    const summaryID = `${idPrefix}-summary-${index}`;
    const open = row.details ? openRowIDs.has(row.id) : false;
    const rowName = row.summaryLabel ?? reactNodeText(row.name);
    const expandLabel = open
      ? t("收起 {name}", { name: rowName || nameLabel })
      : t("展开 {name}", { name: rowName || nameLabel });
    return {
      id: row.id,
      index,
      row,
      draft,
      canReorder,
      bodyID,
      summaryID,
      open,
      expandLabel
    };
  });

  return (
    <div
      ref={root}
      className={`editable-field-list ${className}`.trim()}
      role="group"
      aria-label={label}
      data-field-list-label={label}
      data-reorder-root={onReorder ? "true" : undefined}
    >
      <div className="editable-field-stack">
        {entries.map((entry) => {
          const { row, index, draft, canReorder, bodyID, summaryID, open, expandLabel } = entry;
          return (
            <article
              key={row.id}
              className={[
                "editable-field-bubble",
                draft ? "field-list-draft" : "field-list-row",
                open ? "is-open" : "",
                dropIndex === index ? "field-list-drop-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              data-key={row.id}
              data-editable-field-bubble
              data-list-reorder-index={canReorder ? index : undefined}
            >
              <header
                id={summaryID}
                className={[
                  "editable-field-summary",
                  reorderEnabled ? "has-reorder" : "",
                  valueColumn ? "has-value" : "",
                  editColumn || row.edit ? "has-edit" : "",
                  row.details ? "has-details" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                data-field-list-main-row
              >
                <div className="field-list-reorder" {...fieldEvents}>
                  {canReorder ? (
                    <ListDragHandle index={index} label={row.reorderLabel} />
                  ) : null}
                </div>
                <div className="field-list-name" {...fieldEvents}>
                  {row.name}
                </div>
                {valueColumn ? (
                  <div className="field-list-value" {...fieldEvents}>
                    <div className="field-list-value-content"><span className="sr-only">{valueLabel}</span>{row.value}</div>
                  </div>
                ) : null}
                {editColumn || row.edit ? (
                  <div className="field-list-edit" {...fieldEvents}>
                    {row.edit}
                  </div>
                ) : null}
                <div className="field-list-actions" {...fieldEvents}>
                  {row.details ? (
                    <Button
                      type="button"
                      variant="ghost"
                      className="field-list-expand"
                      aria-label={expandLabel}
                      aria-expanded={open}
                      aria-controls={bodyID}
                      onClick={() => toggleRow(row.id)}
                    >
                      <ChevronDown size={16} aria-hidden="true" />
                    </Button>
                  ) : null}
                  {row.onRemove ? (
                    <Button
                      type="button"
                      variant="ghost"
                      className="field-list-remove"
                      aria-label={row.removeLabel ?? t("删除字段")}
                      onClick={row.onRemove}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </Button>
                  ) : !draft ? (
                    <span className="field-list-lock" aria-label={t("内置字段不可删除")}>
                      <LockKeyhole size={14} aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
              </header>
              {row.details ? (
                <div
                  id={bodyID}
                  className="editable-field-body field-list-detail"
                  role="region"
                  aria-labelledby={summaryID}
                  hidden={!open}
                  data-field-list-detail
                >
                  {row.details}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
      {onAdd ? <ListAddButton label={addLabel} onAdd={addRow} /> : null}
    </div>
  );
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

export function InlineFieldName({
  value,
  onCommit,
  validate,
  draft = false,
  label = t("字段名称"),
  placeholder = t("新字段名称")
}: {
  value: string;
  onCommit: (name: string) => void;
  validate?: (name: string) => string;
  draft?: boolean;
  label?: string;
  placeholder?: string;
}) {
  const [text, setText] = useState(value);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const errorID = useId();
  useEffect(() => {
    setText(value);
    setError("");
    input.current?.setCustomValidity("");
  }, [value]);
  useEffect(() => {
    const sync = () => input.current?.setCustomValidity(error);
    sync();
    const frame = window.requestAnimationFrame(sync);
    return () => window.cancelAnimationFrame(frame);
  }, [error]);
  function message(next: string) {
    return draft && next === ""
      ? ""
      : !next.trim()
        ? t("字段名不能为空或重复。")
        : validate?.(next.trim()) ?? "";
  }
  function commit() {
    const reason = message(text);
    input.current?.setCustomValidity(reason);
    setError(reason);
    if (reason || (draft && text === "")) return;
    const next = text.trim();
    setText(next);
    if (draft || next !== value) onCommit(next);
  }
  return (
    <div className="field-list-name-editor">
      <Input
        ref={input}
        aria-label={label}
        placeholder={placeholder}
        value={text}
        aria-invalid={!!error}
        aria-describedby={error ? errorID : undefined}
        onChange={(event) => {
          const next = event.target.value;
          const reason = message(next);
          setText(next);
          setError(reason);
          event.target.setCustomValidity(reason);
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            commit();
            requestAnimationFrame(() => {
              const bubble = event.currentTarget.closest<HTMLElement>("[data-editable-field-bubble]");
              const nextBubble = bubble?.nextElementSibling as HTMLElement | null;
              nextBubble
                ?.querySelector<HTMLInputElement>(".field-list-name input")
                ?.focus({ preventScroll: true });
            });
          }
          if (event.key === "Escape" && text !== value) {
            event.preventDefault();
            event.stopPropagation();
            setText(value);
            setError("");
            input.current?.setCustomValidity("");
          }
        }}
      />
      {error ? (
        <span id={errorID} className="workbench-field-error">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function useFieldListKeys(count: number) {
  const [keys, setKeys] = useState(() =>
    Array.from({ length: count }, () => crypto.randomUUID())
  );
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

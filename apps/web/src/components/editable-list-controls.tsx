/* eslint-disable react-refresh/only-export-components */
import { GripVertical, Plus } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { t } from "../i18n";
import { Button } from "../ui";

export function ListAddButton({ label, onAdd, disabled }: { label: string; onAdd: () => void; disabled?: boolean }) {
  return <div className="field-list-add-bar"><Button type="button" variant="ghost" size="md" className="field-list-add" aria-label={label} title={label} disabled={disabled} onClick={onAdd} iconStart={<Plus size={14} aria-hidden="true" />} /></div>;
}

export function ListDragHandle({ index, label }: { index: number; label?: string }) {
  return <Button type="button" variant="ghost" size="md" draggable={false} className="field-list-drag-handle" aria-label={label ?? t("拖动调整顺序")} title={label ?? t("拖动调整顺序")} data-list-drag-index={index} iconStart={<GripVertical size={14} aria-hidden="true" />} />;
}

// Scope all events to the owning list so nested lists never reorder their parents.
export function useListReorder(root: RefObject<HTMLElement | null>, onReorder?: (from: number, to: number) => void) {
  const [target, setTarget] = useState<number | null>(null);
  const source = useRef<number | null>(null);
  const callback = useRef(onReorder);
  useEffect(() => { callback.current = onReorder; }, [onReorder]);
  const enabled = !!onReorder;
  useEffect(() => {
    const element = root.current;
    if (!element || !enabled) return;
    let activePointer: number | null = null;
    let keyboardTarget: number | null = null;
    let draggedHandle: HTMLElement | null = null;
    const owns = (node: HTMLElement | null) => node?.closest("[data-reorder-root]") === element;
    const handle = (event: Event) => {
      const node = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-list-drag-index]") ?? null;
      return owns(node) ? node : null;
    };
    const rowIndex = (node: HTMLElement | null) => {
      const row = node?.closest<HTMLElement>("[data-list-reorder-index]") ?? null;
      return owns(row) ? Number(row!.dataset.listReorderIndex) : null;
    };
    const focusControl = (node: HTMLElement) =>
      node.matches("button, [tabindex]")
        ? node
        : node.querySelector<HTMLElement>("button:not([disabled]), [tabindex]:not([tabindex='-1'])") ?? node;
    const reset = () => { source.current = null; activePointer = null; keyboardTarget = null; draggedHandle = null; setTarget(null); };
    const finish = (index: number | null) => {
      const from = source.current, focus = draggedHandle;
      reset();
      if (from !== null && index !== null && from !== index) callback.current?.(from, index);
      if (!focus) return;
      const focusIndex = index ?? from;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const moved = focusIndex === null
          ? null
          : Array.from(element.querySelectorAll<HTMLElement>("[data-list-drag-index]"))
              .find(node => owns(node) && Number(node.dataset.listDragIndex) === focusIndex);
        focusControl(moved ?? focus).focus({ preventScroll: true });
      }));
    };
    const pointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      const node = handle(event);
      if (!node) return;
      source.current = Number(node.dataset.listDragIndex); draggedHandle = node; activePointer = event.pointerId;
      node.setPointerCapture(event.pointerId);
      focusControl(node).focus({ preventScroll: true });
      event.preventDefault(); event.stopPropagation();
    };
    const pointerMove = (event: PointerEvent) => {
      if (activePointer !== event.pointerId) return;
      setTarget(rowIndex(document.elementFromPoint(event.clientX, event.clientY) as HTMLElement | null));
    };
    const pointerUp = (event: PointerEvent) => {
      if (activePointer === event.pointerId) finish(rowIndex(document.elementFromPoint(event.clientX, event.clientY) as HTMLElement | null));
    };
    const pointerCancel = (event: PointerEvent) => { if (activePointer === event.pointerId) reset(); };
    const keyDown = (event: KeyboardEvent) => {
      const node = handle(event);
      if (!node) return;
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault(); event.stopPropagation();
        if (source.current === null) { source.current = Number(node.dataset.listDragIndex); draggedHandle = node; keyboardTarget = source.current; setTarget(keyboardTarget); }
        else finish(keyboardTarget);
      } else if (source.current !== null && ["ArrowUp", "ArrowDown", "Escape"].includes(event.key)) {
        event.preventDefault(); event.stopPropagation();
        if (event.key === "Escape") { reset(); return; }
        const indices = Array.from(element.querySelectorAll<HTMLElement>("[data-list-reorder-index]")).filter(owns).map(row => Number(row.dataset.listReorderIndex));
        const next = indices.indexOf(keyboardTarget ?? source.current) + (event.key === "ArrowUp" ? -1 : 1);
        keyboardTarget = indices[Math.max(0, Math.min(indices.length - 1, next))] ?? null;
        setTarget(keyboardTarget);
      }
    };
    element.addEventListener("pointerdown", pointerDown, true);
    element.addEventListener("pointermove", pointerMove);
    element.addEventListener("pointerup", pointerUp);
    element.addEventListener("pointercancel", pointerCancel);
    element.addEventListener("keydown", keyDown);
    return () => {
      element.removeEventListener("pointerdown", pointerDown, true); element.removeEventListener("pointermove", pointerMove);
      element.removeEventListener("pointerup", pointerUp); element.removeEventListener("pointercancel", pointerCancel);
      element.removeEventListener("keydown", keyDown);
    };
  }, [root, enabled]);
  return target;
}

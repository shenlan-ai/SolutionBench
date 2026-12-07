import { useBlocker } from "@tanstack/react-router";
import { SlDialog } from "@shenlan/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { t } from "./i18n";
import { Button, formatError, InlineError } from "./ui";

export function useTaskDraftGuard(active: boolean, resourceName?: string) {
  const dialogRef = useRef<HTMLElement>(null);
  const dirty = useRef(false);
  const saveHandler = useRef<(() => Promise<void>) | undefined>(undefined);
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const registerSave = useCallback((handler: (() => Promise<void>) | undefined) => { saveHandler.current = handler; }, []);
  const setDirty = useCallback((value: boolean) => { dirty.current = value; }, []);
  const blocker = useBlocker({
    disabled: !active,
    withResolver: true,
    enableBeforeUnload: () => dirty.current,
    shouldBlockFn: ({ current, next }) => {
      if (!dirty.current || current.pathname === next.pathname) return false;
      return true;
    }
  });
  useEffect(() => {
    if (blocker.status !== "blocked") return;
    let frame = window.requestAnimationFrame(() => {
      dialogRef.current?.setAttribute("role", "alertdialog");
      frame = window.requestAnimationFrame(() => {
        const actions = dialogRef.current?.querySelectorAll<HTMLButtonElement>(
          '[data-slot="dialog-actions"] button:not([disabled])'
        );
        actions?.[0]?.focus({ preventScroll: true });
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [blocker.status]);
  const stay = () => {
    if (savingRef.current) return;
    if (blocker.status === "blocked") { setError(""); blocker.reset(); }
  };
  const saveAndLeave = async () => {
    if (savingRef.current || blocker.status !== "blocked" || !saveHandler.current) return;
    savingRef.current = true;
    setSaving(true);
    setError("");
    try {
      await saveHandler.current();
      blocker.proceed();
    } catch (reason) {
      setError(formatError(reason));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };
  const dialog = <SlDialog
    ref={dialogRef}
    open={blocker.status === "blocked"}
    onOpenChange={open => { if (!open) stay(); }}
    title={t("有未保存的修改")}
    description={t("对「{name}」的修改尚未保存。离开后，这些修改将丢失。", {
      name: resourceName || t("当前 Task")
    })}
    size="md"
    closeOnBackdrop={!saving}
    className="task-draft-confirmation"
    actions={
      <>
        <Button variant="quiet" disabled={saving} onClick={stay}>{t("继续编辑")}</Button>
        <Button variant="quiet" disabled={saving} onClick={() => { if (!savingRef.current && blocker.status === "blocked") blocker.proceed(); }}>{t("放弃修改")}</Button>
        <Button variant="primary" pending={saving} disabled={saving} onClick={() => void saveAndLeave()}>{t("保存并离开")}</Button>
      </>
    }
  >
    <div className="task-draft-body" aria-busy={saving}>
      {error ? <InlineError>{error}</InlineError> : null}
    </div>
  </SlDialog>;
  return { setDirty, registerSave, dialog };
}

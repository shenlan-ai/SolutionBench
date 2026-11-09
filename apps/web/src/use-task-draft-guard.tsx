import { useBlocker } from "@tanstack/react-router";
import { AlertDialog } from "@heroui/react";
import { Focusable } from "react-aria-components";
import { useCallback, useEffect, useRef, useState } from "react";
import { t } from "./i18n";
import { Button, formatError, InlineError } from "./ui";

export function useTaskDraftGuard(active: boolean) {
  const dirty = useRef(false);
  const saveHandler = useRef<(() => Promise<void>) | undefined>(undefined);
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const registerSave = useCallback((handler: (() => Promise<void>) | undefined) => { saveHandler.current = handler; }, []);
  const returnFocus = useRef<HTMLElement | null>(null);
  const restoreFocus = useRef(false);
  const restoreFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(restoreFrame.current), []);
  const backdropRef = useCallback((element: HTMLDivElement | null) => {
    if (element || !restoreFocus.current) return;
    restoreFrame.current = requestAnimationFrame(() => {
      restoreFocus.current = false;
      if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
    });
  }, []);
  const setDirty = useCallback((value: boolean) => { dirty.current = value; }, []);
  const blocker = useBlocker({
    disabled: !active,
    withResolver: true,
    enableBeforeUnload: () => dirty.current,
    shouldBlockFn: ({ current, next }) => {
      if (!dirty.current || current.pathname === next.pathname) return false;
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      return true;
    }
  });
  const stay = () => {
    if (savingRef.current) return;
    if (blocker.status === "blocked") { setError(""); restoreFocus.current = true; blocker.reset(); }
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
  const dialog = <AlertDialog isOpen={blocker.status === "blocked"} onOpenChange={open => { if (!open) stay(); }}>
    <AlertDialog.Backdrop ref={backdropRef} className="task-draft-backdrop" isDismissable={false} isKeyboardDismissDisabled={saving}>
      <AlertDialog.Container className="task-draft-container" placement="center" size="md">
        <AlertDialog.Dialog className="task-draft-confirmation">
          <div aria-busy={saving} onKeyDown={event => {
            if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); stay(); }
          }}>
            <AlertDialog.Header className="task-draft-header"><AlertDialog.Heading level={2}>{t("有未保存的修改")}</AlertDialog.Heading></AlertDialog.Header>
            <AlertDialog.Body className="task-draft-body"><p>{t("是否保存本次任务修改？")}</p>{error ? <InlineError>{error}</InlineError> : null}</AlertDialog.Body>
            <AlertDialog.Footer className="task-draft-footer">
              <Button variant="quiet" disabled={saving} onClick={() => { if (!savingRef.current && blocker.status === "blocked") blocker.proceed(); }}>{t("放弃修改")}</Button>
              <Focusable autoFocus><Button variant="primary" disabled={saving} onClick={() => void saveAndLeave()}>{saving ? t("保存中") : t("保存并离开")}</Button></Focusable>
            </AlertDialog.Footer>
          </div>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  </AlertDialog>;
  return { setDirty, registerSave, dialog };
}

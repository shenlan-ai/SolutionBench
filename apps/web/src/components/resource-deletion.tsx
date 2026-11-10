import { AlertDialog } from "@heroui/react";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Focusable, Pressable } from "react-aria-components";

import { api, APIError } from "../api";
import { restoreFocusAfterOverlay } from "../focusReturn";
import { t } from "../i18n";
import type { ResourceDeletionPlan, ResourceRef } from "../types";
import { Button, InlineError, formatError } from "../ui";

const reasonLabels: Record<string, string> = {
  plan: "该计划将从目录移除", task: "引用该任务", dataset_version: "使用该数据集的版本",
  solution: "包含该方案", solution_template: "方案使用该模板版本", evaluation_template: "绑定该评测模板版本"
};

export function DeleteResourceAction({ resource, name, onDeleted }: { resource: ResourceRef; name: string; onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<ResourceDeletionPlan>();
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(true);
  const saving = useRef(false);
  const generation = useRef(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const restoreOnExit = useRef(false);
  const restoreFrame = useRef(0);
  const queryClient = useQueryClient();
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; cancelAnimationFrame(restoreFrame.current); }; }, []);
  const backdropRef = useCallback((node: HTMLDivElement | null) => {
    if (node || !restoreOnExit.current) return;
    // The parent Dialog's delayed focus can race with the nested FocusScope restore.
    restoreFrame.current = requestAnimationFrame(() => {
      const button = trigger.current;
      if (!mounted.current || !restoreOnExit.current || !button?.isConnected) return;
      restoreOnExit.current = false;
      if (document.activeElement === document.body || document.activeElement === button.closest('[role="dialog"]')) {
        button.focus({ preventScroll: true });
      }
    });
  }, []);

  async function load() {
    const current = ++generation.current;
    setPreview(undefined); setLoading(true); setError("");
    try {
      const result = await api.planResourceDeletion(resource);
      if (mounted.current && generation.current === current) setPreview(result);
    } catch (reason) {
      if (mounted.current && generation.current === current) setError(formatError(reason));
    } finally {
      if (mounted.current && generation.current === current) setLoading(false);
    }
  }

  function changeOpen(next: boolean) {
    if (pending) return;
    restoreOnExit.current = !next;
    setOpen(next);
    if (next) void load(); else { generation.current++; setPreview(undefined); setLoading(false); }
  }

  async function confirm() {
    if (!preview || loading || saving.current) return;
    saving.current = true;
    setPending(true); setError("");
    try {
      await api.applyResourceDeletion(preview.resource, preview.fingerprint);
      void queryClient.invalidateQueries();
      if (mounted.current) {
        restoreFocusAfterOverlay({
          target: trigger.current,
          overlay: () =>
            document.querySelector<HTMLElement>(
              '[data-slot="drawer-dialog"]:not(.resource-delete-dialog)'
            ),
          fallback: () =>
            document.querySelector<HTMLElement>("main [data-page-heading]"),
          waitForRemoval: true
        });
        setOpen(false);
        onDeleted();
      }
    } catch (reason) {
      if (!mounted.current) return;
      if (reason instanceof APIError && reason.code === "deletion_preview_stale") {
        setPreview(undefined); setError(t("引用关系已变化，请重新检查影响后再次确认。"));
      } else { setError(formatError(reason)); }
    } finally { saving.current = false; if (mounted.current) setPending(false); }
  }

  return <AlertDialog isOpen={open} onOpenChange={changeOpen}>
    <Pressable><Button ref={trigger} variant="quiet" className="resource-delete-trigger"><Trash2 size={14} />{t("删除")}</Button></Pressable>
    <AlertDialog.Backdrop ref={backdropRef} className="resource-delete-backdrop" isDismissable={!pending} isKeyboardDismissDisabled={pending}>
      <AlertDialog.Container className="resource-delete-container" placement="center" size="md">
        <AlertDialog.Dialog className="resource-delete-dialog">
          <AlertDialog.Header className="resource-delete-header">
            <AlertDialog.Heading>{t("确认删除评测要素")}</AlertDialog.Heading>
            <p className="resource-delete-name">{name}{resource.version ? ` · v${resource.version}` : ""}</p>
          </AlertDialog.Header>
          <AlertDialog.Body className="resource-delete-body">
            <p>{t("删除后将从目录和新建选项中移除。历史运行、结果和报告会保留。")}</p>
            {loading ? <p role="status">{t("正在检查受影响的评测计划…")}</p> : null}
            {preview ? <>
              <h3>{t("可能受影响的评测计划（{count}）", { count: preview.affected_plan_count })}</h3>
              {preview.affected_plans.length ? <>
                <p>{t("以下计划将无法再次执行，已有结果仍可查看。")}</p>
                <ul className="resource-delete-plans" aria-label={t("受影响的评测计划")}>
                  {preview.affected_plans.map(plan => <li key={plan.id}>
                    <strong>{plan.name} · v{plan.version}</strong>
                    <code>{plan.id}</code>
                    <span>{plan.reasons.map(reason => reasonLabels[reason] ? t(reasonLabels[reason]) : reason).join(" · ")}</span>
                  </li>)}
                </ul>
              </> : <p>{t("没有评测计划引用此要素。")}</p>}
              {preview.historical_run_count > 0 ? <p>{t("保留 {count} 次历史运行及其结果。", { count: preview.historical_run_count })}</p> : null}
              {preview.active_run_count > 0 ? <p>{t("其中 {count} 次运行尚未结束，将继续使用原配置。", { count: preview.active_run_count })}</p> : null}
            </> : null}
            {error ? <InlineError>{error}</InlineError> : null}
            {!preview ? <Button variant="quiet" pending={loading} disabled={loading} onClick={() => load()}>{t("重新检查影响")}</Button> : null}
          </AlertDialog.Body>
          <AlertDialog.Footer className="resource-delete-footer">
            <Focusable autoFocus><Button variant="quiet" disabled={pending} onClick={() => changeOpen(false)}>{t("取消")}</Button></Focusable>
            <Button variant="primary" pending={pending} disabled={!preview || loading || pending} onClick={() => void confirm()}>{t("确认删除")}</Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  </AlertDialog>;
}

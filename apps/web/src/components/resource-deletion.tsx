import { SlButton, SlDialog } from "@shenlan/ui";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { api, APIError } from "../api";
import { restoreFocusAfterOverlay } from "../focusReturn";
import { t } from "../i18n";
import type { ResourceDeletionPlan, ResourceRef } from "../types";
import { Button, InlineError, formatError } from "../ui";

const reasonLabels: Record<string, string> = {
  plan: "该计划将从目录移除",
  task: "引用该任务",
  dataset_version: "使用该数据集的版本",
  solution: "包含该方案",
  solution_template: "方案使用该模板版本",
  evaluation_template: "绑定该评测模板版本"
};

export function DeleteResourceAction({
  resource,
  name,
  onDeleted
}: {
  resource: ResourceRef;
  name: string;
  onDeleted: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<ResourceDeletionPlan>();
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(true);
  const dialogRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const saving = useRef(false);
  const generation = useRef(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    let focusFrame = 0;
    const roleFrame = window.requestAnimationFrame(() => {
      dialogRef.current?.setAttribute("role", "alertdialog");
      const close = dialogRef.current?.querySelector<HTMLButtonElement>(
        '[data-slot="dialog-close"]'
      );
      if (close) {
        close.hidden = true;
        close.tabIndex = -1;
        const closeRoot = close.closest<HTMLElement>(
          '[data-slot="corner-close-control"]'
        );
        if (closeRoot) {
          closeRoot.hidden = true;
          closeRoot.style.display = "none";
        }
      }
      focusFrame = window.requestAnimationFrame(() => {
        dialogRef.current
          ?.querySelector<HTMLElement>(
            '[data-slot="dialog-actions"] button:not([disabled])'
          )
          ?.focus({ preventScroll: true });
      });
    });
    return () => {
      window.cancelAnimationFrame(roleFrame);
      window.cancelAnimationFrame(focusFrame);
    };
  }, [open]);

  async function load() {
    const current = ++generation.current;
    setPreview(undefined);
    setLoading(true);
    setError("");
    try {
      const result = await api.planResourceDeletion(resource);
      if (mounted.current && generation.current === current) setPreview(result);
    } catch (reason) {
      if (mounted.current && generation.current === current) setError(formatError(reason));
    } finally {
      if (mounted.current && generation.current === current) setLoading(false);
    }
  }

  function restoreFocusAfterClose() {
    restoreFocusAfterOverlay({
      target: triggerRef.current,
      overlay: () => document.querySelector<HTMLElement>('[role="alertdialog"]'),
      fallback: () => document.querySelector<HTMLElement>("main h1[data-page-heading]")
    });
  }

  function changeOpen(next: boolean) {
    if (pending) return;
    if (!next && open) restoreFocusAfterClose();
    setOpen(next);
    if (next) {
      void load();
    } else {
      generation.current++;
      setPreview(undefined);
      setLoading(false);
    }
  }

  async function confirm() {
    if (!preview || loading || saving.current) return;
    saving.current = true;
    setPending(true);
    setError("");
    try {
      await api.applyResourceDeletion(preview.resource, preview.fingerprint);
      void queryClient.invalidateQueries();
      if (mounted.current) {
        restoreFocusAfterClose();
        setOpen(false);
        onDeleted();
      }
    } catch (reason) {
      if (!mounted.current) return;
      if (reason instanceof APIError && reason.code === "deletion_preview_stale") {
        setPreview(undefined);
        setError(t("引用关系已变化，请重新检查影响后再次确认。"));
      } else {
        setError(formatError(reason));
      }
    } finally {
      saving.current = false;
      if (mounted.current) setPending(false);
    }
  }

  return (
    <>
      <SlButton
        ref={triggerRef}
        variant="secondary"
        size="sm"
        iconStart={<Trash2 size={14} aria-hidden="true" />}
        className="resource-delete-trigger"
        onPress={() => changeOpen(true)}
      >
        {t("删除")}
      </SlButton>
      <SlDialog
        ref={dialogRef}
        open={open}
        onOpenChange={changeOpen}
        title={t("确认删除评测要素")}
        description={`${name}${resource.version ? ` · v${resource.version}` : ""}`}
        size="md"
        closeOnBackdrop={!pending}
        className="resource-delete-dialog"
        actions={
          <>
            <Button variant="quiet" disabled={pending} onClick={() => changeOpen(false)}>
              {t("取消")}
            </Button>
            <Button
              variant="danger"
              pending={pending}
              disabled={!preview || loading || pending}
              onClick={() => void confirm()}
            >
              {t("确认删除")}
            </Button>
          </>
        }
      >
        <div className="resource-delete-body">
          <p>{t("删除后将从目录和新建选项中移除。历史运行、结果和报告会保留。")}</p>
          {loading ? <p role="status">{t("正在检查受影响的评测计划…")}</p> : null}
          {preview ? (
            <>
              <h3>{t("可能受影响的评测计划（{count}）", { count: preview.affected_plan_count })}</h3>
              {preview.affected_plans.length ? (
                <>
                  <p>{t("以下计划将无法再次执行，已有结果仍可查看。")}</p>
                  <ul className="resource-delete-plans" aria-label={t("受影响的评测计划")}>
                    {preview.affected_plans.map(plan => (
                      <li key={plan.id}>
                        <strong>{plan.name} · v{plan.version}</strong>
                        <code>{plan.id}</code>
                        <span>
                          {plan.reasons
                            .map(reason => (reasonLabels[reason] ? t(reasonLabels[reason]) : reason))
                            .join(" · ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>{t("没有评测计划引用此要素。")}</p>
              )}
              {preview.historical_run_count > 0 ? (
                <p>{t("保留 {count} 次历史运行及其结果。", { count: preview.historical_run_count })}</p>
              ) : null}
              {preview.active_run_count > 0 ? (
                <p>{t("其中 {count} 次运行尚未结束，将继续使用原配置。", { count: preview.active_run_count })}</p>
              ) : null}
            </>
          ) : null}
          {error ? <InlineError>{error}</InlineError> : null}
          {!preview ? (
            <Button variant="quiet" pending={loading} disabled={loading} onClick={() => load()}>
              {t("重新检查影响")}
            </Button>
          ) : null}
        </div>
      </SlDialog>
    </>
  );
}

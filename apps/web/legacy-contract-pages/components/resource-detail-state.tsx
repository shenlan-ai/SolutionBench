import { CircleAlert, FileQuestion, RotateCw } from "lucide-react";
import { t } from "../i18n";
import type { ResourceDetailResult } from "../useResourceDetail";
import { Button, LoadingState } from "../ui";
import { HelpTooltip } from "./help-tooltip";

export function ResourceDetailState({ state, onClose }: {
  state: Pick<ResourceDetailResult<unknown>, "status" | "retry">;
  onClose: () => void;
}) {
  if (state.status === "idle" || state.status === "ready") return null;
  const loading = state.status === "loading";
  const missing = state.status === "not-found";
  const title = missing ? t("资源不存在") : t("加载失败");
  const Icon = missing ? FileQuestion : CircleAlert;
  return <section className="resource-detail-state" data-state={state.status}>
    {loading ? <LoadingState text={t("正在加载资源")} /> : <>
      <Icon size={28} aria-hidden="true" />
      <div className="help-heading" role="alert">
        <h2>{title}</h2>
        <HelpTooltip label={title}>{missing
          ? t("该资源可能已删除，或链接中的标识或版本不正确。")
          : t("暂时无法读取此资源，请检查服务连接后重试，或返回目录。")}</HelpTooltip>
      </div>
    </>}
    <div className="resource-detail-state-actions">
      <Button variant="primary" pending={loading} onClick={state.retry} disabled={loading}><RotateCw size={15} />{t("重试")}</Button>
      <Button variant="quiet" onClick={onClose}>{t("返回目录")}</Button>
    </div>
  </section>;
}

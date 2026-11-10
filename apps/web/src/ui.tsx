/* eslint-disable react-refresh/only-export-components */
import clsx from "clsx";
import { isValidElement, useEffect, useRef, useState } from "react";
import { HelpTooltip } from "./components/help-tooltip";
import { AlertCircle, LoaderCircle, Rows3 } from "lucide-react";

import { Alert, AlertDescription } from "./components/ui/alert";
import { Badge as BaseBadge } from "./components/ui/badge";
import { Button as BaseButton } from "./components/animate-ui/components/buttons/button";
import { Card, CardContent } from "./components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "./components/ui/empty";
import { Label } from "./components/ui/label";
import { Progress } from "./components/ui/progress";
import { Separator } from "./components/ui/separator";
import { CountingNumber } from "./components/animate-ui/primitives/texts/counting-number";
import { getLanguage, t } from "./i18n";
import { metricDirectionLabel, metricLabel } from "./labels";
import type { MetricAggregate, RunStatus } from "./types";

export function PanelTitle({
  title,
  detail,
  action
}: {
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="panel-title">
      <div className="help-heading">
        <h2>{title}</h2>
        {detail ? <HelpTooltip label={title}>{detail}</HelpTooltip> : null}
      </div>
      {action}
    </div>
  );
}

export function PageSection({
  title,
  detail,
  action,
  children,
  className
}: {
  title: string;
  detail?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={clsx("page-section", className)}>
      <PanelTitle title={title} detail={detail ?? ""} action={action} />
      <Separator className="page-section-rule" />
      {children}
    </section>
  );
}

export function FormActionBar({
  hint,
  children,
  className
}: {
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("form-action-bar", className)}>
      <span />
      <div className="help-heading">{children}{hint ? <HelpTooltip label={t("保存说明")}>{hint}</HelpTooltip> : null}</div>
    </div>
  );
}

export function EmptyState({
  text,
  compact = false,
  action
}: {
  text: string;
  compact?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <Empty className={clsx("empty-state", compact && "empty-state-compact")}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Rows3 size={compact ? 16 : 22} />
        </EmptyMedia>
        <EmptyDescription>{text}</EmptyDescription>
      </EmptyHeader>
      {action}
    </Empty>
  );
}

export function InlineError({ children }: { children: React.ReactNode }) {
  return (
    <Alert variant="destructive" className="inline-error">
      <AlertCircle size={15} />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export function LoadingState({ text = t("正在加载") }: { text?: string }) {
  return (
    <div className="loading-state" role="status">
      <LoaderCircle className="spin" size={17} />
      <span>{text === t("正在加载") ? t(text) : text}</span>
    </div>
  );
}

export function DefinitionGrid({ values }: { values: Record<string, string | number> }) {
  return (
    <dl className="definition-grid">
      {Object.entries(values).map(([label, value]) => (
        <div key={label}>
          <dt>{t(label)}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MetricCard({ metric }: { metric: MetricAggregate }) {
  const percentage =
    metric.name.includes("rate") ||
    ["accuracy", "macro_precision", "macro_recall", "macro_f1"].includes(metric.name);
  return (
    <Card className="result-metric">
      <CardContent>
        <span>{metricLabel(metric.name)}</span>
        <strong>{percentage ? `${(metric.value * 100).toFixed(2)}%` : metric.value.toFixed(3)}</strong>
        {percentage ? <Progress value={metric.value * 100} className="metric-progress" /> : null}
        <small>
          {t("{count} 个样本", { count: metric.sample_count })}
          {metric.direction ? ` · ${metricDirectionLabel(metric.direction)}` : ""}
        </small>
      </CardContent>
    </Card>
  );
}

export type ButtonVariant = "primary" | "quiet" | "danger" | "ghost";

const buttonVariantMap = {
  primary: "default",
  quiet: "outline",
  danger: "destructive",
  ghost: "ghost"
} as const;

type SharedButtonProps = Omit<
  React.ComponentProps<typeof BaseButton>,
  "variant" | "size" | "asChild" | "onClick" | "children"
> & {
  variant?: ButtonVariant;
  pending?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
  children?: React.ReactNode;
};

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    (typeof value === "object" || typeof value === "function") &&
    value !== null &&
    "then" in value &&
    typeof value.then === "function"
  );
}

function includesVisibleText(node: React.ReactNode): boolean {
  if (typeof node === "string") {
    return node.trim().length > 0;
  }
  if (typeof node === "number") {
    return true;
  }
  if (Array.isArray(node)) {
    return node.some(includesVisibleText);
  }
  if (
    isValidElement<{
      children?: React.ReactNode;
      "aria-hidden"?: boolean | "true" | "false";
    }>(node)
  ) {
    if (node.props["aria-hidden"] === true || node.props["aria-hidden"] === "true") {
      return false;
    }
    return includesVisibleText(node.props.children);
  }
  return false;
}

export function Button({
  variant = "quiet",
  className,
  pending = false,
  disabled = false,
  onClick,
  children,
  ...props
}: SharedButtonProps) {
  const [automaticPending, setAutomaticPending] = useState(false);
  const inFlight = useRef(false);
  const mounted = useRef(false);
  const isPending = pending || automaticPending;
  const pendingMode = includesVisibleText(children) ? "text" : "icon";

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || isPending || inFlight.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (!onClick) {
      return;
    }

    inFlight.current = true;
    setAutomaticPending(true);

    let result: void | Promise<unknown>;
    try {
      result = onClick(event);
    } catch (error) {
      inFlight.current = false;
      if (mounted.current) {
        setAutomaticPending(false);
      }
      throw error;
    }

    if (isPromiseLike(result)) {
      void Promise.resolve(result)
        .then(
          () => undefined,
          () => undefined
        )
        .finally(() => {
          inFlight.current = false;
          if (mounted.current) {
            setAutomaticPending(false);
          }
        });
      return;
    }

    inFlight.current = false;
    setAutomaticPending(false);
  };

  return (
    <BaseButton
      variant={buttonVariantMap[variant]}
      size="sm"
      hoverScale={1}
      tapScale={0.98}
      {...props}
      disabled={disabled || isPending}
      onClick={handleClick}
      aria-busy={isPending || undefined}
      data-pending={isPending ? "true" : "false"}
      data-pending-mode={pendingMode}
      className={clsx(
        "motion-button",
        variant === "primary" && "primary-button",
        variant === "quiet" && "quiet-button",
        variant === "danger" && "danger-button",
        variant === "ghost" && "ghost-button",
        className
      )}
    >
      {isPending ? (
        <LoaderCircle
          className="button-pending-spinner spin"
          size={16}
          strokeWidth={2}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </BaseButton>
  );
}

export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = ""
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  return (
    <span className="animated-number">
      <CountingNumber
        number={value}
        decimalPlaces={decimals}
        transition={{ stiffness: 130, damping: 24 }}
      />
      {suffix}
    </span>
  );
}

export function StatusBadge({ status }: { status: RunStatus | string }) {
  return (
    <BaseBadge variant="outline" className={clsx("status-badge", `status-${status}`)}>
      {statusLabel(status)}
    </BaseBadge>
  );
}

export function Field({
  label,
  hint,
  children,
  wide = false,
  width = wide ? "full" : "standard"
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  wide?: boolean;
  width?: "compact" | "standard" | "long" | "full";
}) {
  return (
    <div className={clsx("field-label", `field-size-${width}`, wide && "field-wide")}>
      <Label className="field-control"><span>{label}</span>{children}</Label>
      {hint ? <HelpTooltip label={label}>{hint}</HelpTooltip> : null}
    </div>
  );
}

export function statusLabel(status: RunStatus | string) {
  return (
    {
      queued: t("排队中"),
      running: t("执行中"),
      succeeded: t("已完成"),
      failed: t("失败"),
      cancelled: t("已取消"),
      open: t("进行中"),
      completed: t("已完成"),
      pending: t("待处理"),
      pass: t("通过"),
      fail: t("不通过"),
      uncertain: t("不确定")
    }[status] ?? status
  );
}

export function formatDate(value?: string) {
  if (!value) return t("未开始");
  return new Intl.DateTimeFormat(getLanguage(), {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function formatCell(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function formatReferenceOutput(value: Record<string, unknown>) {
  if ("text" in value) return formatCell(value.text);
  if ("label" in value) return formatCell(value.label);
  return formatCell(value);
}

export function resultOutputSummary(result: {
  error?: { code: string; message: string };
  normalized_output?: Record<string, unknown>;
}) {
  if (result.error) return `${result.error.code}: ${result.error.message}`;
  const output = result.normalized_output ?? {};
  if (typeof output.text === "string") return output.text;
  if (typeof output.transcript === "string") return output.transcript;
  if (typeof output.audio_uri === "string" && output.audio_uri) return output.audio_uri;
  if (typeof output.audio_base64 === "string" && output.audio_base64) return t("内联音频");
  return formatCell(output);
}

export function OutputSummary({
  result
}: {
  result: {
    error?: { code: string; message: string };
    normalized_output?: Record<string, unknown>;
  };
}) {
  if (result.error) {
    return <BaseBadge variant="destructive">{result.error.code}</BaseBadge>;
  }
  const output = result.normalized_output ?? {};
  if (typeof output.label === "string" && output.label) {
    return <BaseBadge variant="secondary">{output.label}</BaseBadge>;
  }
  if (typeof output.status === "string" && output.status) {
    return <BaseBadge variant="outline">{output.status}</BaseBadge>;
  }
  if (typeof output.text === "string") {
    return <span className="output-summary-text">{output.text}</span>;
  }
  if (typeof output.transcript === "string") {
    return <span className="output-summary-text">{output.transcript}</span>;
  }
  return <code className="output-summary-code">{formatCell(output)}</code>;
}

export function parseJSONObject(value: string): Record<string, unknown> {
  const parsed = JSON.parse(value) as unknown;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(t("必须是 JSON 对象"));
  }
  return parsed as Record<string, unknown>;
}

export function formatError(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

/* eslint-disable react-refresh/only-export-components */
import clsx from "clsx";
import React from "react";
import { HelpTooltip } from "./components/help-tooltip";
import { AlertCircle, Rows3 } from "lucide-react";

import {
  SlAlert,
  SlBadge,
  SlButton,
  SlDescriptionList,
  SlEmptyState,
  SlField,
  SlFieldDescription,
  SlFieldError,
  SlFieldLabel,
  SlProgress,
  SlSeparator,
  SlSpinner
} from "@shenlan/ui";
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
      <SlSeparator className="page-section-rule" />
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
    <SlEmptyState
      title={text}
      icon={<Rows3 size={compact ? 16 : 22} />}
      action={action}
      className={clsx("empty-state", compact && "empty-state-compact")}
    />
  );
}

export function InlineError({ children }: { children: React.ReactNode }) {
  return (
    <SlAlert
      title={t("错误")}
      description={<><AlertCircle size={15} />{children}</>}
      tone="danger"
      className="inline-error"
    />
  );
}

export function LoadingState({ text = t("正在加载") }: { text?: string }) {
  return (
    <div className="loading-state">
      <SlSpinner label={text} size="sm" />
      <span>{text === t("正在加载") ? t(text) : text}</span>
    </div>
  );
}

export function DefinitionGrid({
  values,
  columns = 2
}: {
  values: Record<string, React.ReactNode>;
  columns?: 1 | 2 | 3;
}) {
  return (
    <SlDescriptionList
      columns={columns}
      items={Object.entries(values).map(([label, value]) => ({
        term: t(label),
        description: value
      }))}
    />
  );
}

export function MetricCard({ metric }: { metric: MetricAggregate }) {
  const percentage =
    metric.name.includes("rate") ||
    ["accuracy", "macro_precision", "macro_recall", "macro_f1"].includes(metric.name);
  return (
    <div className="result-metric">
      <span>{metricLabel(metric.name)}</span>
      <strong>{percentage ? `${(metric.value * 100).toFixed(2)}%` : metric.value.toFixed(3)}</strong>
      {percentage ? (
        <SlProgress
          label={metricLabel(metric.name)}
          value={metric.value * 100}
          size="sm"
          className="metric-progress"
        />
      ) : null}
      <small>
        {t("{count} 个样本", { count: metric.sample_count })}
        {metric.direction ? ` · ${metricDirectionLabel(metric.direction)}` : ""}
      </small>
    </div>
  );
}

export type ButtonVariant = "primary" | "quiet" | "danger" | "ghost";

const buttonVariantMap = {
  primary: "primary",
  quiet: "secondary",
  danger: "danger",
  ghost: "ghost"
} as const;

type SharedButtonProps = Omit<
  React.ComponentProps<"button">,
  "onClick" | "children" | "disabled"
> & {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  pending?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
  children?: React.ReactNode;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
  disabled?: boolean;
};

export function Button({
  variant = "quiet",
  size = "sm",
  className,
  pending = false,
  disabled = false,
  onClick,
  children,
  iconStart,
  iconEnd,
  ...props
}: SharedButtonProps) {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const mountedRef = React.useRef(true);
  const [localPending, setLocalPending] = React.useState(false);
  const {
    "aria-label": ariaLabel,
    "aria-busy": ariaBusy,
    "aria-controls": ariaControls,
    "aria-current": ariaCurrent,
    "aria-expanded": ariaExpanded,
    "aria-haspopup": ariaHaspopup,
    "aria-pressed": ariaPressed,
    autoFocus,
    form,
    id,
    name,
    title,
    type,
    value,
    style,
    ...dataProps
  } = props;
  const isPending = pending || localPending;
  const hasText = hasVisibleButtonText(children);
  const pendingMode = hasText ? "text" : "icon";

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return (
    <SlButton
      ref={buttonRef}
      variant={buttonVariantMap[variant]}
      size={size}
      interaction="press"
      {...dataProps}
      disabled={disabled || isPending}
      loading={isPending}
      onPress={() => {
        const result = onClick?.({
          currentTarget: buttonRef.current as HTMLButtonElement,
          target: buttonRef.current as HTMLButtonElement,
          preventDefault: () => undefined,
          stopPropagation: () => undefined,
          nativeEvent: {},
          bubbles: true,
          cancelable: true,
          defaultPrevented: false,
          eventPhase: 3,
          isTrusted: true,
          isDefaultPrevented: () => false,
          isPropagationStopped: () => false,
          persist: () => undefined,
          timeStamp: Date.now(),
          type: "click"
        } as unknown as React.MouseEvent<HTMLButtonElement>);
        if (result && typeof (result as PromiseLike<unknown>).then === "function") {
          setLocalPending(true);
          void Promise.resolve(result).then(
            () => {
              if (mountedRef.current) setLocalPending(false);
            },
            () => {
              if (mountedRef.current) setLocalPending(false);
            }
          );
        }
        return result;
      }}
      ariaLabel={ariaLabel}
      aria-busy={ariaBusy === true || ariaBusy === "true"}
      aria-controls={ariaControls}
      aria-current={ariaCurrent}
      aria-expanded={normalizeBooleanAttribute(ariaExpanded)}
      aria-haspopup={ariaHaspopup}
      aria-pressed={normalizeBooleanAttribute(ariaPressed)}
      autoFocus={autoFocus}
      form={form}
      id={id}
      name={name}
      title={title}
      type={type}
      iconStart={iconStart}
      iconEnd={iconEnd}
      {...(value !== undefined ? { value: String(value) } : {})}
      style={style}
      data-pending={isPending ? "true" : undefined}
      data-pending-mode={pendingMode}
      className={clsx(
        "motion-button",
        hasText && variant === "primary" && "primary-button",
        hasText && variant === "quiet" && "quiet-button",
        hasText && variant === "danger" && "danger-button",
        hasText && variant === "ghost" && "ghost-button",
        className
      )}
    >
      {children}
    </SlButton>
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
  return <span className="animated-number">{value.toFixed(decimals)}{suffix}</span>;
}

export function StatusBadge({ status }: { status: RunStatus | string }) {
  return (
    <SlBadge
      tone={statusTone(status)}
      shape="pill"
      className={clsx("status-badge", `status-${status}`)}
    >
      {statusLabel(status)}
    </SlBadge>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  wide = false,
  required = false,
  invalid = false,
  disabled = false,
  width = wide ? "full" : "standard"
}: {
  label: string;
  hint?: string;
  error?: React.ReactNode;
  children: React.ReactNode;
  wide?: boolean;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  width?: "compact" | "standard" | "long" | "full";
}) {
  return (
    <SlField
      className={clsx("sl-form-field", `field-size-${width}`, wide && "field-wide")}
      required={required}
      invalid={invalid || Boolean(error)}
      disabled={disabled}
    >
      <SlFieldLabel>{label}</SlFieldLabel>
      <FieldLabelContext.Provider value={label}>{children}</FieldLabelContext.Provider>
      {hint ? <SlFieldDescription>{hint}</SlFieldDescription> : null}
      <SlFieldError>{error}</SlFieldError>
    </SlField>
  );
}

const FieldLabelContext = React.createContext<string | undefined>(undefined);

export function useFieldLabel() {
  return React.useContext(FieldLabelContext);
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

function statusTone(status: RunStatus | string): "neutral" | "success" | "warning" | "danger" | "brand" {
  if (status === "succeeded" || status === "pass" || status === "completed") return "success";
  if (status === "failed" || status === "fail") return "danger";
  if (status === "running" || status === "pending" || status === "queued") return "warning";
  if (status === "open" || status === "uncertain") return "brand";
  return "neutral";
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
    return <SlBadge tone="danger">{result.error.code}</SlBadge>;
  }
  const output = result.normalized_output ?? {};
  if (typeof output.label === "string" && output.label) {
    return <SlBadge tone="neutral">{output.label}</SlBadge>;
  }
  if (typeof output.status === "string" && output.status) {
    return <SlBadge tone="neutral">{output.status}</SlBadge>;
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

function normalizeBooleanAttribute(
  value: React.AriaAttributes["aria-expanded"] | React.AriaAttributes["aria-pressed"]
): boolean | undefined {
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  return undefined;
}

function hasVisibleButtonText(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some(child => {
    if (typeof child === "string" || typeof child === "number") {
      return String(child).trim().length > 0;
    }
    return React.isValidElement<{ children?: React.ReactNode }>(child)
      ? hasVisibleButtonText(child.props.children)
      : false;
  });
}

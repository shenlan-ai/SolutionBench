import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  DateField,
  Label,
  Switch,
  TimeField
} from "@heroui/react";
import { I18nProvider as AriaI18nProvider } from "react-aria-components";
import type { CalendarDate, Time } from "@internationalized/date";
import {
  CalendarClock,
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { api } from "../api";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { LibrarySearchField, LibrarySelect } from "../components/library-controls";
import { ResourceTable } from "../components/resource-table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from "../components/ui/sheet";
import { t, useI18n } from "../i18n";
import {
  defaultScheduleWallTime,
  formatInTimeZone,
  scheduleInstant,
  scheduleWallTime,
  supportedTimeZones
} from "../scheduleEditing";
import type {
  RegressionSchedule,
  RegressionScheduleInput,
  RegressionScheduleTriggerResult
} from "../types";
import {
  Button,
  EmptyState,
  Field,
  InlineError,
  LoadingState,
  formatError
} from "../ui";
import { HeaderCount, PageHeader, WorkbenchSection } from "../workbench";
import { useWorkspaceData } from "../WorkspaceContext";

const CADENCES = ["hourly", "daily", "weekly"] as const;
const NOTIFICATION_POLICIES = ["never", "failures", "regressions", "always"] as const;

type Cadence = (typeof CADENCES)[number];
type NotificationPolicy = (typeof NOTIFICATION_POLICIES)[number];
type ScheduleActionNotice =
  | { kind: "disabled"; name: string }
  | { kind: "triggered"; name: string; executionID: string; reused: boolean }
  | { kind: "not_triggered"; name: string; reason: string };

export function SchedulesPage({ selectedId }: { selectedId?: string }) {
  const { language } = useI18n();
  const params = useParams({ strict: false }) as { scheduleId?: string };
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { plans, plansLoading } = useWorkspaceData();
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editorPending, setEditorPending] = useState(false);
  const [notice, setNotice] = useState<ScheduleActionNotice>();
  const [schedulesLoadError, setSchedulesLoadError] = useState<Error | null>(null);
  const scheduleID = selectedId ?? params.scheduleId;
  const schedules = useQuery({
    queryKey: ["regression-schedules"],
    queryFn: api.regressionSchedules
  });
  useEffect(() => {
    if (schedules.error) {
      setSchedulesLoadError(schedules.error);
    } else if (schedules.isSuccess) {
      setSchedulesLoadError(null);
    }
  }, [schedules.error, schedules.isSuccess]);
  const routedSchedule = useQuery({
    queryKey: ["regression-schedule", scheduleID],
    queryFn: () => api.regressionSchedule(scheduleID!),
    enabled: Boolean(scheduleID)
  });
  const items = useMemo(() => schedules.data?.items ?? [], [schedules.data?.items]);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return items;
    return items.filter((schedule) =>
      [
        schedule.name,
        schedule.plan_id,
        plans.find((plan) => plan.id === schedule.plan_id)?.name ?? "",
        schedule.timezone,
        cadenceLabel(schedule.cadence),
        notificationPolicyLabel(schedule.notification_policy)
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(normalized)
    );
  }, [items, plans, query]);
  const disable = useMutation({
    mutationFn: (schedule: RegressionSchedule) =>
      api.updateRegressionSchedule(schedule.id, scheduleInput(schedule, { enabled: false })),
    onSuccess: async (updated) => {
      setNotice({ kind: "disabled", name: updated.name });
      await refreshScheduleQueries(queryClient, updated.id);
    }
  });
  const trigger = useMutation({
    mutationFn: (schedule: RegressionSchedule) =>
      api.triggerRegressionSchedule(schedule.id, true),
    onSuccess: async (result, schedule) => {
      setNotice(triggerNotice(schedule, result));
      await refreshScheduleQueries(queryClient, schedule.id);
    }
  });
  const actionError = disable.error ?? trigger.error;
  const closeRoutedSheet = () => {
    if (editorPending) return;
    if (scheduleID) void navigate({ to: "/schedules" });
  };
  const openSchedule = (schedule: RegressionSchedule) => {
    void navigate({ to: "/schedules/$scheduleId", params: { scheduleId: schedule.id } });
  };
  const creating = createOpen && !scheduleID;
  const pageLoading = schedules.isLoading || plansLoading;

  return (
    <div className="page-stack">
      <PageHeader
        title={t("定时任务")}
        description={t("按小时、每日或每周触发已保存的 BenchmarkPlan。")}
        meta={
          <HeaderCount loading={pageLoading}>
            {t("{count} 个定时任务", { count: items.length })}
          </HeaderCount>
        }
        actions={
          <Button
            variant="primary"
            disabled={pageLoading}
            onClick={() => setCreateOpen(true)}
          >
            <Plus size={15} />
            {t("新建定时任务")}
          </Button>
        }
      />

      <WorkbenchSection
        title={t("调度目录")}
        action={
          <LibrarySearchField
            className="search-field-compact"
            ariaLabel={t("搜索定时任务")}
            placeholder={t("搜索名称、计划或时区")}
            value={query}
            onChange={setQuery}
          />
        }
      >
        {notice ? <ScheduleNotice notice={notice} /> : null}
        {actionError ? <InlineError>{formatError(actionError)}</InlineError> : null}
        {(schedules.isLoading && !schedulesLoadError) || plansLoading ? (
          <LoadingState text={t("正在加载定时任务")} />
        ) : schedulesLoadError ? (
          <div className="feature-empty">
            <span className="feature-empty-icon"><CalendarClock size={22} /></span>
            <div>
              <strong>{t("定时任务加载失败")}</strong>
              <p>{formatError(schedulesLoadError)}</p>
            </div>
            <Button
              variant="quiet"
              pending={schedules.isFetching}
              disabled={schedules.isFetching}
              onClick={() => schedules.refetch()}
            >
              <RotateCcw size={14} />
              {t("重试")}
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="feature-empty">
            <span className="feature-empty-icon"><CalendarClock size={22} /></span>
            <div>
              <strong>{t("还没有定时任务")}</strong>
              <p>{t("选择一个已保存的 BenchmarkPlan，并设置首次运行时间。")}</p>
            </div>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus size={14} />
              {t("新建定时任务")}
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState text={t("没有匹配的定时任务")} compact />
        ) : (
          <div className="resource-table-shell schedule-records-table">
            <ResourceTable
              items={filtered}
              rowKey={(schedule) => schedule.id}
              onOpen={openSchedule}
              selectAllLabel={t("定时任务")}
              selectRowLabel={(schedule) => schedule.name}
              openRowLabel={(schedule) => t("编辑 {name}", { name: schedule.name })}
              columns={[
                {
                  id: "name",
                  header: t("定时任务"),
                  primary: true,
                  cell: (schedule) => (
                    <span>
                      <span className="resource-cell-primary">{schedule.name}</span>
                      <span className="resource-cell-secondary">
                        {cadenceLabel(schedule.cadence)}
                      </span>
                    </span>
                  )
                },
                {
                  id: "plan",
                  header: t("BenchmarkPlan"),
                  cell: (schedule) => planLabel(plans, schedule.plan_id)
                },
                {
                  id: "cadence",
                  header: t("周期"),
                  cell: (schedule) => cadenceLabel(schedule.cadence)
                },
                {
                  id: "next-run",
                  header: t("下次运行"),
                  cell: (schedule) => (
                    <span>
                      <span>{formatInTimeZone(schedule.next_run_at, schedule.timezone, language)}</span>
                      <span className="resource-cell-secondary">{schedule.timezone}</span>
                    </span>
                  )
                },
                {
                  id: "enabled",
                  header: t("状态"),
                  cell: (schedule) => (
                    <Badge variant={schedule.enabled ? "secondary" : "outline"}>
                      {schedule.enabled ? t("已启用") : t("已停用")}
                    </Badge>
                  )
                },
                {
                  id: "notification",
                  header: t("通知策略"),
                  cell: (schedule) => notificationPolicyLabel(schedule.notification_policy)
                },
                {
                  id: "actions",
                  header: t("操作"),
                  align: "right",
                  cell: (schedule) => (
                    <div className="schedule-row-actions" onClick={(event) => event.stopPropagation()}>
                      {schedule.enabled ? (
                        <>
                          <Button
                            variant="ghost"
                            pending={trigger.isPending && trigger.variables?.id === schedule.id}
                            disabled={disable.isPending || trigger.isPending}
                            aria-label={t("立即运行 {name}", { name: schedule.name })}
                            onClick={() => trigger.mutate(schedule)}
                          >
                            <Play size={14} />
                            {t("运行")}
                          </Button>
                          <Button
                            variant="ghost"
                            pending={disable.isPending && disable.variables?.id === schedule.id}
                            disabled={disable.isPending || trigger.isPending}
                            aria-label={t("停用 {name}", { name: schedule.name })}
                            onClick={() => disable.mutate(schedule)}
                          >
                            <Pause size={14} />
                            {t("停用")}
                          </Button>
                        </>
                      ) : (
                        <span className="header-note">{t("运行已停用")}</span>
                      )}
                    </div>
                  )
                }
              ]}
            />
          </div>
        )}
      </WorkbenchSection>

      <Sheet
        open={Boolean(scheduleID)}
        onOpenChange={(open) => {
          if (!open) closeRoutedSheet();
        }}
      >
        <SheetContent
          side="right"
          className="workbench-sheet detail-drawer-wide"
          closeDisabled={editorPending}
        >
          <SheetHeader>
            <SheetTitle>{routedSchedule.data ? t("编辑定时任务") : t("定时任务")}</SheetTitle>
            {routedSchedule.data ? (
              <SheetDescription>{routedSchedule.data.name}</SheetDescription>
            ) : null}
          </SheetHeader>
          {routedSchedule.isLoading ? (
            <div className="detail-drawer-body">
              <LoadingState text={t("正在加载定时任务")} />
            </div>
          ) : routedSchedule.isError ? (
            <div className="detail-drawer-body page-stack">
              <InlineError>{formatError(routedSchedule.error)}</InlineError>
              <Button variant="quiet" onClick={closeRoutedSheet}>{t("返回目录")}</Button>
            </div>
          ) : routedSchedule.data ? (
            <ScheduleEditor
              key={routedSchedule.data.id}
              schedule={routedSchedule.data}
              onPendingChange={setEditorPending}
              onCancel={closeRoutedSheet}
              onSaved={async (updated) => {
                await refreshScheduleQueries(queryClient, updated.id);
              }}
            />
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet
        open={creating}
        onOpenChange={(open) => {
          if (!open && !editorPending) setCreateOpen(false);
        }}
      >
        <SheetContent
          side="right"
          className="workbench-sheet detail-drawer-wide"
          closeDisabled={editorPending}
        >
          <SheetHeader>
            <SheetTitle help={t("创建后 BenchmarkPlan 不能更换。")}>
              {t("新建定时任务")}
            </SheetTitle>
          </SheetHeader>
          <ScheduleEditor
            key="new-schedule"
            onPendingChange={setEditorPending}
            onCancel={() => setCreateOpen(false)}
            onSaved={async (created) => {
              setCreateOpen(false);
              await refreshScheduleQueries(queryClient, created.id);
              void navigate({ to: "/schedules/$scheduleId", params: { scheduleId: created.id } });
            }}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

function ScheduleEditor({
  schedule,
  onCancel,
  onSaved,
  onPendingChange
}: {
  schedule?: RegressionSchedule;
  onCancel: () => void;
  onSaved: (schedule: RegressionSchedule) => void | Promise<void>;
  onPendingChange: (pending: boolean) => void;
}) {
  const { language } = useI18n();
  const { plans } = useWorkspaceData();
  const form = useRef<HTMLFormElement>(null);
  const initialTimeZone =
    schedule?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const initialWall = schedule
    ? scheduleWallTime(schedule.next_run_at, initialTimeZone)
    : defaultScheduleWallTime(initialTimeZone);
  const [name, setName] = useState(schedule?.name ?? "");
  const [planID, setPlanID] = useState(schedule?.plan_id ?? "");
  const [enabled, setEnabled] = useState(schedule?.enabled ?? true);
  const [cadence, setCadence] = useState<Cadence>(
    isCadence(schedule?.cadence) ? schedule.cadence : "daily"
  );
  const [timezone, setTimeZone] = useState(initialTimeZone);
  const [date, setDate] = useState<CalendarDate | null>(initialWall.date);
  const [time, setTime] = useState<Time | null>(initialWall.time);
  const [notificationPolicy, setNotificationPolicy] = useState<NotificationPolicy>(
    isNotificationPolicy(schedule?.notification_policy)
      ? schedule.notification_policy
      : "never"
  );
  const [idempotencyWindow, setIdempotencyWindow] = useState(
    String(schedule?.idempotency_window_seconds ?? 3600)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const timezones = useMemo(supportedTimeZones, []);
  const mutation = useMutation({
    mutationFn: (body: RegressionScheduleInput) =>
      schedule
        ? api.updateRegressionSchedule(schedule.id, body)
        : api.createRegressionSchedule(body),
    onMutate: () => onPendingChange(true),
    onSettled: () => onPendingChange(false),
    onSuccess: async (saved) => {
      await onSaved(saved);
    }
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateScheduleDraft({
      name,
      planID,
      date,
      time,
      timezone,
      idempotencyWindow
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      requestAnimationFrame(() => {
        form.current
          ?.querySelector<HTMLElement>(
            'input[aria-invalid="true"], [data-invalid="true"] input, [data-invalid="true"] [role="spinbutton"], [data-invalid="true"] .select__trigger'
          )
          ?.focus({ preventScroll: true });
      });
      return;
    }
    const nextRunAt = scheduleInstant(date!, time!, timezone);
    mutation.mutate({
      plan_id: planID,
      name: name.trim(),
      enabled,
      cadence,
      timezone,
      next_run_at: nextRunAt,
      notification_policy: notificationPolicy,
      idempotency_window_seconds: Number(idempotencyWindow)
    });
  };

  return (
    <AriaI18nProvider locale={language}>
    <form
      ref={form}
      className="sheet-form editor-form schedule-editor"
      aria-label={schedule ? t("编辑定时任务") : t("新建定时任务")}
      onSubmit={submit}
      noValidate
    >
      <section className="editor-section">
        <header className="editor-section-heading">
          <div className="editor-section-title"><h3>{t("任务身份")}</h3></div>
        </header>
        <div className="form-grid">
          <Field label={t("任务名称")} wide>
            <Input
              value={name}
              disabled={mutation.isPending}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "schedule-name-error" : undefined}
              placeholder={t("例如：每日回归检查")}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((current) => ({ ...current, name: "" }));
              }}
            />
          </Field>
          {schedule ? (
            <div className="schedule-plan-lock">
              <span>{t("BenchmarkPlan")}</span>
              <strong>{planLabel(plans, schedule.plan_id)}</strong>
              <small>{t("创建后不可更换")}</small>
            </div>
          ) : (
            <Field label={t("BenchmarkPlan")} hint={t("创建后不能更换计划。")} wide>
              <LibrarySelect
                ariaLabel={t("BenchmarkPlan")}
                value={planID}
                isInvalid={Boolean(errors.planID)}
                describedBy={errors.planID ? "schedule-plan-error" : undefined}
                onChange={(value) => {
                  setPlanID(value);
                  setErrors((current) => ({ ...current, planID: "" }));
                }}
                disabled={mutation.isPending}
                placeholder={t("选择已保存的 Plan")}
                options={[
                  { value: "", label: t("选择已保存的 Plan") },
                  ...plans.map((plan) => ({
                    value: plan.id,
                    label: `${plan.name} · v${plan.version}`,
                    textValue: plan.name
                  }))
                ]}
              />
            </Field>
          )}
        </div>
        {errors.name ? <small id="schedule-name-error" className="workbench-field-error">{errors.name}</small> : null}
        {errors.planID ? <small id="schedule-plan-error" className="workbench-field-error">{errors.planID}</small> : null}
      </section>

      <section className="editor-section">
        <header className="editor-section-heading">
          <div className="editor-section-title"><h3>{t("触发节奏")}</h3></div>
        </header>
        <div className="schedule-control-grid">
          <Field label={t("周期")}>
            <LibrarySelect
              ariaLabel={t("周期")}
              value={cadence}
              onChange={(value) => setCadence(value as Cadence)}
              disabled={mutation.isPending}
              options={CADENCES.map((value) => ({
                value,
                label: cadenceLabel(value)
              }))}
            />
          </Field>
          <Field label={t("时区")}>
            <LibrarySelect
              ariaLabel={t("时区")}
              value={timezone}
              isInvalid={Boolean(errors.timezone)}
              describedBy={errors.timezone ? "schedule-timezone-error" : undefined}
              onChange={(value) => {
                setTimeZone(value);
                setErrors((current) => ({ ...current, timezone: "" }));
              }}
              disabled={mutation.isPending}
              options={timezones.map((value) => ({ value, label: value }))}
            />
          </Field>
          <Field label={t("下次运行日期")}>
            <DateField
              aria-label={t("下次运行日期")}
              value={date}
              onChange={setDate}
              isDisabled={mutation.isPending}
              isInvalid={Boolean(errors.next_run_at)}
            >
              <DateField.Group>
                <DateField.Input>
                  {(segment) => <DateField.Segment segment={segment} />}
                </DateField.Input>
              </DateField.Group>
            </DateField>
          </Field>
          <Field label={t("下次运行时间")}>
            <TimeField
              aria-label={t("下次运行时间")}
              value={time}
              onChange={setTime}
              isDisabled={mutation.isPending}
              isInvalid={Boolean(errors.next_run_at)}
            >
              <TimeField.Group>
                <TimeField.Input>
                  {(segment) => <TimeField.Segment segment={segment} />}
                </TimeField.Input>
              </TimeField.Group>
            </TimeField>
          </Field>
        </div>
        {errors.next_run_at ? (
          <small className="workbench-field-error">{errors.next_run_at}</small>
        ) : null}
        {errors.timezone ? <small id="schedule-timezone-error" className="workbench-field-error">{errors.timezone}</small> : null}
      </section>

      <section className="editor-section">
        <header className="editor-section-heading">
          <div className="editor-section-title"><h3>{t("执行与回报")}</h3></div>
        </header>
        <div className="schedule-control-grid">
          <Field label={t("通知策略")}>
            <LibrarySelect
              ariaLabel={t("通知策略")}
              value={notificationPolicy}
              onChange={(value) => setNotificationPolicy(value as NotificationPolicy)}
              disabled={mutation.isPending}
              options={NOTIFICATION_POLICIES.map((value) => ({
                value,
                label: notificationPolicyLabel(value)
              }))}
            />
          </Field>
          <Field
            label={t("幂等窗口（秒）")}
            hint={t("相同窗口内的自动和手动触发会复用同一个 Plan 执行。")}
          >
            <Input
              type="number"
              min={1}
              step={1}
              value={idempotencyWindow}
              disabled={mutation.isPending}
              aria-invalid={Boolean(errors.idempotencyWindow)}
              onChange={(event) => {
                setIdempotencyWindow(event.target.value);
                setErrors((current) => ({ ...current, idempotencyWindow: "" }));
              }}
            />
          </Field>
        </div>
        {errors.idempotencyWindow ? (
          <small className="workbench-field-error">{errors.idempotencyWindow}</small>
        ) : null}
        <div className="schedule-switch-field">
          <div>
            <strong>{t("启用自动调度")}</strong>
            <small>{t("停用后仍可编辑或重新启用，但不会触发。")}</small>
          </div>
          <Switch
            isSelected={enabled}
            isDisabled={mutation.isPending}
            onChange={setEnabled}
          >
            <Switch.Content>
              <Switch.Control><Switch.Thumb /></Switch.Control>
              <Label>{enabled ? t("已启用") : t("已停用")}</Label>
            </Switch.Content>
          </Switch>
        </div>
      </section>

      {mutation.isError ? <InlineError>{formatError(mutation.error)}</InlineError> : null}
      <div className="sheet-actions">
        <Button type="button" variant="ghost" disabled={mutation.isPending} onClick={onCancel}>
          {t("取消")}
        </Button>
        <Button type="submit" variant="primary" pending={mutation.isPending} disabled={mutation.isPending}>
          <Check size={14} />
          {t("保存定时任务")}
        </Button>
      </div>
    </form>
    </AriaI18nProvider>
  );
}

function ScheduleNotice({ notice }: { notice: ScheduleActionNotice }) {
  const text =
    notice.kind === "disabled"
      ? t("定时任务 {name} 已停用。", { name: notice.name })
      : notice.kind === "triggered"
        ? notice.reused
          ? t("定时任务 {name} 已复用现有 Plan 执行 {id}。", {
              name: notice.name,
              id: notice.executionID
            })
          : t("定时任务 {name} 已创建 Plan 执行 {id}。", {
              name: notice.name,
              id: notice.executionID
            })
        : notice.reason === "schedule_disabled"
          ? t("定时任务 {name} 已停用，未创建执行。", { name: notice.name })
          : t("定时任务 {name} 当前未到运行时间，未创建执行。", { name: notice.name });
  return (
    <div className="schedule-action-notice" role="status" aria-live="polite">
      <Check size={15} />
      <span>{text}</span>
    </div>
  );
}

function triggerNotice(
  schedule: RegressionSchedule,
  result: RegressionScheduleTriggerResult
): ScheduleActionNotice {
  if (!result.executed) {
    return { kind: "not_triggered", name: schedule.name, reason: result.reason };
  }
  return {
    kind: "triggered",
    name: schedule.name,
    executionID: result.execution.id,
    reused: result.reused
  };
}

async function refreshScheduleQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  scheduleID: string
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["regression-schedules"] }),
    queryClient.invalidateQueries({ queryKey: ["regression-schedule", scheduleID] }),
    queryClient.invalidateQueries({ queryKey: ["runs"] }),
    queryClient.invalidateQueries({ queryKey: ["plan-executions"] })
  ]);
}

function scheduleInput(
  schedule: RegressionSchedule,
  overrides: Partial<RegressionScheduleInput> = {}
): RegressionScheduleInput {
  return {
    plan_id: schedule.plan_id,
    name: schedule.name,
    enabled: schedule.enabled,
    cadence: schedule.cadence,
    timezone: schedule.timezone,
    next_run_at: schedule.next_run_at,
    notification_policy: schedule.notification_policy,
    idempotency_window_seconds: schedule.idempotency_window_seconds,
    ...overrides
  };
}

function validateScheduleDraft({
  name,
  planID,
  date,
  time,
  timezone,
  idempotencyWindow
}: {
  name: string;
  planID: string;
  date: CalendarDate | null;
  time: Time | null;
  timezone: string;
  idempotencyWindow: string;
}) {
  const errors: Record<string, string> = {};
  if (!name.trim()) errors.name = t("请填写任务名称。");
  if (!planID) errors.planID = t("请选择 BenchmarkPlan。");
  if (!date || !time) errors.next_run_at = t("请选择下次运行日期和时间。");
  if (!timezone) {
    errors.timezone = t("请选择时区。");
  } else {
    try {
      new Intl.DateTimeFormat("en", { timeZone: timezone }).format();
    } catch {
      errors.timezone = t("时区无效。");
    }
  }
  const idempotency = Number(idempotencyWindow);
  if (!Number.isInteger(idempotency) || idempotency <= 0) {
    errors.idempotencyWindow = t("幂等窗口必须是正整数秒数。");
  }
  return errors;
}

function cadenceLabel(cadence: string) {
  return {
    hourly: t("每小时"),
    daily: t("每日"),
    weekly: t("每周")
  }[cadence] ?? cadence;
}

function notificationPolicyLabel(policy: string) {
  return {
    never: t("从不通知"),
    failures: t("执行失败时"),
    regressions: t("检测到回归时"),
    always: t("每次执行后")
  }[policy] ?? policy;
}

function planLabel(plans: ReturnType<typeof useWorkspaceData>["plans"], planID: string) {
  return plans.find((plan) => plan.id === planID)?.name ?? t("计划不可用");
}

function isCadence(value: string | undefined): value is Cadence {
  return CADENCES.includes(value as Cadence);
}

function isNotificationPolicy(value: string | undefined): value is NotificationPolicy {
  return NOTIFICATION_POLICIES.includes(value as NotificationPolicy);
}


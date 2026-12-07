import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  SlDatePicker,
  SlForm,
  SlFormSection,
  SlNumberField,
  SlSwitch,
  type SlDateValue
} from "@shenlan/ui";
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
import { useAlerts, type AlertInput } from "../alerts";
import {
  Badge,
  Input
} from "../components/shenlan-controls";
import { ResourceEditorWorkspace } from "../components/resource-editor-workspace";
import { LibraryComboBox, LibrarySelect } from "../components/library-controls";
import { ResourceTable } from "../components/resource-table";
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
  Field,
  InlineError,
  LoadingState,
  formatError
} from "../ui";
import { HeaderCount, PageHeader, TableCatalog } from "../workbench";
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
  const { notify } = useAlerts();
  const params = useParams({ strict: false }) as { scheduleId?: string };
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { plans, plansLoading } = useWorkspaceData();
  const [editorPending, setEditorPending] = useState(false);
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
  const disable = useMutation({
    mutationFn: (schedule: RegressionSchedule) =>
      api.updateRegressionSchedule(schedule.id, scheduleInput(schedule, { enabled: false })),
    onSuccess: async (updated) => {
      notify(scheduleNoticeAlert({ kind: "disabled", name: updated.name }));
      await refreshScheduleQueries(queryClient, updated.id);
    },
    onError: (error) => {
      notify({
        tone: "danger",
        title: t("定时任务操作失败"),
        description: formatError(error)
      });
    }
  });
  const trigger = useMutation({
    mutationFn: (schedule: RegressionSchedule) =>
      api.triggerRegressionSchedule(schedule.id, true),
    onSuccess: async (result, schedule) => {
      notify(scheduleNoticeAlert(triggerNotice(schedule, result)));
      await refreshScheduleQueries(queryClient, schedule.id);
    },
    onError: (error) => {
      notify({
        tone: "danger",
        title: t("定时任务操作失败"),
        description: formatError(error)
      });
    }
  });
  const openSchedule = (schedule: RegressionSchedule) => {
    void navigate({ to: "/schedules/$scheduleId", params: { scheduleId: schedule.id } });
  };
  const pageLoading = schedules.isLoading || plansLoading;

  if (scheduleID) {
    const closeRoutedEditor = () => {
      if (!editorPending) void navigate({ to: "/schedules" });
    };
    if (routedSchedule.isLoading) {
      return <div className="page-stack">
        <PageHeader title={t("编辑定时任务")} />
        <LoadingState text={t("正在加载定时任务")} />
      </div>;
    }
    if (routedSchedule.isError) {
      return <div className="page-stack">
        <PageHeader title={t("编辑定时任务")} />
        <InlineError>{formatError(routedSchedule.error)}</InlineError>
        <Button variant="quiet" onClick={closeRoutedEditor}>{t("返回目录")}</Button>
      </div>;
    }
    if (routedSchedule.data) {
      return <ResourceEditorWorkspace
        title={t("编辑定时任务")}
        name={routedSchedule.data.name}
        help={t("按小时、每日或每周触发已保存的 BenchmarkPlan。")}
        saving={editorPending}
      >
        <ScheduleEditor
          key={routedSchedule.data.id}
          schedule={routedSchedule.data}
          onPendingChange={setEditorPending}
          onCancel={closeRoutedEditor}
          onSaved={async (updated) => {
            await refreshScheduleQueries(queryClient, updated.id);
            setEditorPending(false);
            void navigate({ to: "/schedules" });
          }}
        />
      </ResourceEditorWorkspace>;
    }
  }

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
            onClick={() => void navigate({ to: "/schedules/new" })}
          >
            <Plus size={15} />
            {t("新建定时任务")}
          </Button>
        }
      />

      <TableCatalog label={t("调度目录")} className="schedule-records-table">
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
            <Button variant="primary" onClick={() => void navigate({ to: "/schedules/new" })}>
              <Plus size={14} />
              {t("新建定时任务")}
            </Button>
          </div>
        ) : (
          <ResourceTable
              items={items}
              rowKey={(schedule) => schedule.id}
              onOpen={openSchedule}
              title={t("调度目录")}
              selectAllLabel={t("定时任务")}
              selectRowLabel={(schedule) => schedule.name}
              openRowLabel={(schedule) => t("编辑 {name}", { name: schedule.name })}
              searchText={(schedule) => [
                schedule.name,
                schedule.plan_id,
                planLabel(plans, schedule.plan_id),
                schedule.timezone,
                cadenceLabel(schedule.cadence),
                notificationPolicyLabel(schedule.notification_policy)
              ]}
              searchPlaceholder={t("搜索名称、计划或时区")}
              filters={[
                {
                  id: "cadence",
                  label: t("周期"),
                  options: CADENCES.map(value => ({ value, label: cadenceLabel(value) })),
                  value: schedule => schedule.cadence
                },
                {
                  id: "enabled",
                  label: t("状态"),
                  options: [
                    { value: true, label: t("已启用") },
                    { value: false, label: t("已停用") }
                  ],
                  value: schedule => schedule.enabled
                },
                {
                  id: "notification",
                  label: t("通知策略"),
                  options: NOTIFICATION_POLICIES.map(value => ({
                    value,
                    label: notificationPolicyLabel(value)
                  })),
                  value: schedule => schedule.notification_policy
                }
              ]}
              noResultsContent={t("没有匹配的定时任务")}
              pageSize={10}
              columns={[
                {
                  id: "name",
                  header: t("定时任务"),
                  primary: true,
                  sortValue: schedule => schedule.name,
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
                  sortValue: schedule => planLabel(plans, schedule.plan_id),
                  cell: (schedule) => planLabel(plans, schedule.plan_id)
                },
                {
                  id: "cadence",
                  header: t("周期"),
                  sortValue: schedule => schedule.cadence,
                  cell: (schedule) => cadenceLabel(schedule.cadence)
                },
                {
                  id: "next-run",
                  header: t("下次运行"),
                  sortValue: schedule => schedule.next_run_at,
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
                  sortValue: schedule => schedule.enabled,
                  cell: (schedule) => (
                    <Badge variant={schedule.enabled ? "secondary" : "outline"}>
                      {schedule.enabled ? t("已启用") : t("已停用")}
                    </Badge>
                  )
                },
                {
                  id: "notification",
                  header: t("通知策略"),
                  sortValue: schedule => schedule.notification_policy,
                  cell: (schedule) => notificationPolicyLabel(schedule.notification_policy)
                },
                {
                  id: "actions",
                  header: t("操作"),
                  sortable: false,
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
        )}
      </TableCatalog>
    </div>
  );
}

export function ScheduleCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  return <ResourceEditorWorkspace
    title={t("新建定时任务")}
    name={t("定时任务")}
    help={t("创建后 BenchmarkPlan 不能更换。")}
    saving={pending}
  >
    <ScheduleEditor
      key="new-schedule"
      onPendingChange={setPending}
      onCancel={() => void navigate({ to: "/schedules" })}
      onSaved={async (created) => {
        await refreshScheduleQueries(queryClient, created.id);
        void navigate({ to: "/schedules" });
      }}
    />
  </ResourceEditorWorkspace>;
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
    schedule?.idempotency_window_seconds ?? 3600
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
            'input[aria-invalid="true"], [data-invalid="true"] input, [data-invalid="true"] [role="spinbutton"], [data-invalid="true"] [data-slot="select-trigger"]'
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
      idempotency_window_seconds: idempotencyWindow
    });
  };
  const dateValue: SlDateValue | null =
    date && time
      ? {
          type: "date-time",
          value: scheduleInstant(date, time, timezone),
          timeZone: timezone
        }
      : null;

  return (
    <SlForm
      ref={form}
      className="sheet-form editor-form schedule-editor"
      aria-label={schedule ? t("编辑定时任务") : t("新建定时任务")}
      onSubmitIntent={submit}
    >
      <SlFormSection title={t("任务身份")}>
        <div className="form-grid">
          <Field label={t("任务名称")} error={errors.name} wide>
            <Input
              value={name}
              disabled={mutation.isPending}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((current) => ({ ...current, name: "" }));
              }}
            />
          </Field>
          {schedule ? (
            <Field label={t("BenchmarkPlan")} hint={t("创建后不可更换")} wide>
              <Input readOnly value={planLabel(plans, schedule.plan_id)} />
            </Field>
          ) : (
            <LibraryComboBox
              className="field-wide field-size-full"
              label={t("BenchmarkPlan")}
              description={t("创建后不能更换计划。")}
              value={planID}
              error={errors.planID}
              required
              onChange={(value) => {
                setPlanID(value);
                setErrors((current) => ({ ...current, planID: "" }));
              }}
              disabled={mutation.isPending}
              placeholder={t("选择已保存的 Plan")}
              options={plans.map((plan) => ({
                value: plan.id,
                label: `${plan.name} · v${plan.version}`,
                textValue: plan.name
              }))}
            />
          )}
        </div>
      </SlFormSection>

      <SlFormSection title={t("触发节奏")}>
        <div className="form-grid">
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
          <LibraryComboBox
            className="field-size-long"
            label={t("时区")}
            value={timezone}
            error={errors.timezone}
            required
            onChange={(value) => {
              setTimeZone(value);
              setErrors((current) => ({ ...current, timezone: "" }));
            }}
            disabled={mutation.isPending}
            options={timezones.map((value) => ({ value, label: value }))}
          />
          <SlDatePicker
            className="field-size-long"
            label={t("下次运行")}
            granularity="minute"
            timeZone={timezone}
            value={dateValue ?? undefined}
            error={errors.next_run_at}
            required
            disabled={mutation.isPending}
            onValueChange={(value) => {
              setErrors((current) => ({ ...current, next_run_at: "" }));
              if (!value) {
                setDate(null);
                setTime(null);
                return;
              }
              const wall = scheduleWallTime(
                value.value,
                value.type === "date-time" ? value.timeZone : timezone
              );
              setDate(wall.date);
              setTime(wall.time);
            }}
          />
        </div>
      </SlFormSection>

      <SlFormSection title={t("执行与回报")}>
        <div className="form-grid">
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
          <SlNumberField
            className="field-size-compact"
            label={t("幂等窗口（秒）")}
            description={t("相同窗口内的自动和手动触发会复用同一个 Plan 执行。")}
            minValue={1}
            step={1}
            value={idempotencyWindow}
            error={errors.idempotencyWindow}
            required
            disabled={mutation.isPending}
            onValueChange={(value) => {
              setIdempotencyWindow(value);
              setErrors((current) => ({ ...current, idempotencyWindow: "" }));
            }}
          />
        </div>
        <div className="schedule-switch-field">
          <div>
            <strong>{t("启用自动调度")}</strong>
            <small>{t("停用后仍可编辑或重新启用，但不会触发。")}</small>
          </div>
          <SlSwitch
            checked={enabled}
            disabled={mutation.isPending}
            onCheckedChange={setEnabled}
          >
            {enabled ? t("已启用") : t("已停用")}
          </SlSwitch>
        </div>
      </SlFormSection>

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
    </SlForm>
  );
}

function scheduleNoticeAlert(notice: ScheduleActionNotice): AlertInput {
  if (notice.kind === "disabled") {
    return {
      tone: "success",
      title: t("定时任务已停用"),
      description: t("定时任务 {name} 已停用。", { name: notice.name })
    };
  }
  if (notice.kind === "triggered") {
    return {
      tone: "success",
      title: notice.reused ? t("已复用 Plan 执行") : t("已创建 Plan 执行"),
      description: notice.reused
        ? t("定时任务 {name} 已复用现有 Plan 执行 {id}。", {
            name: notice.name,
            id: notice.executionID
          })
        : t("定时任务 {name} 已创建 Plan 执行 {id}。", {
            name: notice.name,
            id: notice.executionID
          })
    };
  }
  return {
    tone: "warning",
    title: t("未创建 Plan 执行"),
    description:
      notice.reason === "schedule_disabled"
        ? t("定时任务 {name} 已停用，未创建执行。", { name: notice.name })
        : t("定时任务 {name} 当前未到运行时间，未创建执行。", { name: notice.name })
  };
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
  idempotencyWindow: number;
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
  if (!Number.isInteger(idempotencyWindow) || idempotencyWindow <= 0) {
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


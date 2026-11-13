import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardCheck, Download } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { ResourceTable, type ResourceTableColumn } from "./components/resource-table";
import { t } from "./i18n";
import { reviewModeLabel, reviewStatusLabel, reviewVerdictLabel, reviewVisibilityLabel } from "./labels";
import { Checkbox, Input } from "./components/shenlan-controls";
import { LibrarySelect } from "./components/library-controls";
import type { ReviewItem, ReviewSession } from "./types";
import { Button, Field, EmptyState, DefinitionGrid, formatCell, formatError, InlineError, LoadingState } from "./ui";
export function ReviewWorkspace({
  runId,
  sessions,
  onChanged
}: {
  runId: string;
  sessions: ReviewSession[];
  onChanged: () => void;
}) {
  const queryClient = useQueryClient();
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [error, setError] = useState("");
  const [published, setPublished] = useState("");
  const session =
    sessions.find((candidate) => candidate.id === selectedSessionId) ?? sessions[0];
  useEffect(() => {
    if (!sessions.some((candidate) => candidate.id === selectedSessionId)) {
      setSelectedSessionId(sessions[0]?.id ?? "");
    }
  }, [selectedSessionId, sessions]);
  const items = useQuery({
    queryKey: ["review-items", session?.id],
    queryFn: () => api.reviewItems(runId, session!.id),
    enabled: Boolean(session)
  });
  const complete = useMutation({
    mutationFn: () => api.completeReview(runId, session!.id),
    onSuccess: () => {
      onChanged();
      void queryClient.invalidateQueries({ queryKey: ["review-items", session?.id] });
    },
    onError: (reason) => setError(formatError(reason))
  });
  const publish = useMutation({
    mutationFn: () => api.publishReview(runId, session!.id),
    onSuccess: (version) => {
      setPublished(
        t("数据集 v{version} · {id}", {
          version: version.version,
          id: version.id
        })
      );
      onChanged();
    },
    onError: (reason) => setError(formatError(reason))
  });

  if (!session) {
    return <EmptyState text={t("该运行没有绑定需要执行的 human-review EvaluationTemplate")} />;
  }
  const requiredReviewers =
    session.review_config?.reviewers_per_case ??
    Math.max(1, session.summary.independent_reviews ?? 1);
  const independentReviews = session.summary.independent_reviews ?? 0;
  const reviewerRequirementMet =
    independentReviews >= session.summary.total * requiredReviewers;

  return (
    <div className="review-workspace">
      <div className="review-toolbar">
        <Field label={t("评审会话")}>
          <LibrarySelect
            ariaLabel={t("评审会话")}
            value={session.id}
            onChange={setSelectedSessionId}
            options={sessions.map((candidate) => ({
              value: candidate.id,
              label: `${candidate.name} · ${reviewStatusLabel(candidate.status)}`
            }))}
          />
        </Field>
        <DefinitionGrid
          values={{
            [t("评审进度")]: `${(session.summary.completion_rate * 100).toFixed(1)}%`,
            [t("通过率")]:
              session.summary.pass_rate === undefined
                ? "—"
                : `${(session.summary.pass_rate * 100).toFixed(1)}%`,
            [t("平均分")]: session.summary.mean_score?.toFixed(2) ?? "—",
            [t("冲突")]: session.summary.unresolved_conflicts ?? 0,
            [t("评审模式")]: reviewModeLabel(session.review_config?.review_mode),
            [t("可见性")]: reviewVisibilityLabel(session.review_config?.visibility)
          }}
        />
        <div className="report-actions">
          {session.status === "open" && (
            <Button
              variant="primary"
              pending={complete.isPending}
              disabled={
                session.summary.pending > 0 ||
                !reviewerRequirementMet ||
                (session.summary.unresolved_conflicts ?? 0) > 0 ||
                complete.isPending
              }
              onClick={() => complete.mutate()}
            >
              <ClipboardCheck size={15} />
              {t("完成评审")}</Button>
          )}
          {session.status === "completed" && session.review_config && (
            <Button variant="quiet" pending={publish.isPending} disabled={publish.isPending} onClick={() => publish.mutate()}>
              <Download size={15} />
              {t("发布为 DatasetVersion")}</Button>
          )}
        </div>
      </div>
      {error && <InlineError>{error}</InlineError>}
      {published && <p className="cell-note">{t("已发布派生版本：")}{published}</p>}
      {items.isLoading ? (
        <LoadingState text={t("正在加载评审项")} />
      ) : (
        <ReviewTable
          runId={runId}
          session={session}
          items={items.data?.items ?? []}
          onChanged={() => {
            onChanged();
            void queryClient.invalidateQueries({ queryKey: ["review-items", session.id] });
          }}
        />
      )}
    </div>
  );
}

function ReviewTable({
  runId,
  session,
  items,
  onChanged
}: {
  runId: string;
  session: ReviewSession;
  items: ReviewItem[];
  onChanged: () => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});
  const dirtyIDs = useMemo(
    () => new Set(Object.entries(drafts).filter(([, draft]) => draft.dirty).map(([id]) => id)),
    [drafts]
  );

  useEffect(() => {
    setDrafts(current => {
      const next: Record<string, ReviewDraft> = {};
      for (const item of items) {
        next[item.id] =
          current[item.id]?.dirty === true ? current[item.id] : reviewDraft(item);
      }
      return next;
    });
  }, [items]);

  const draftFor = (item: ReviewItem) => drafts[item.id] ?? reviewDraft(item);
  const updateDraft = (item: ReviewItem, patch: Partial<ReviewDraft>) => {
    setDrafts(current => ({
      ...current,
      [item.id]: {
        ...(current[item.id] ?? reviewDraft(item)),
        ...patch,
        dirty: true
      }
    }));
  };
  const markSaved = (itemID: string) => {
    setDrafts(current =>
      current[itemID] ? { ...current, [itemID]: { ...current[itemID], dirty: false } } : current
    );
    onChanged();
  };
  if (items.length === 0) return <EmptyState text={t("评审项正在生成")} />;

  const columns: ResourceTableColumn<ReviewItem>[] = [
    {
      id: "case",
      header: t("Case"),
      primary: true,
      sortValue: item => item.external_id,
      cell: item => <span className="mono">{item.external_id}</span>
    },
    {
      id: "input",
      header: t("输入"),
      sortValue: item => formatCell(item.input),
      cell: item => (
        <span className="review-cell-truncate" title={formatCell(item.input)}>
          {formatCell(item.input)}
        </span>
      )
    },
    {
      id: "output",
      header: t("输出"),
      sortValue: item => formatCell(item.normalized_output),
      cell: item => (
        <span className="review-cell-truncate" title={formatCell(item.normalized_output)}>
          {formatCell(item.normalized_output)}
          {item.solution_name ? <small className="cell-note">{item.solution_name}</small> : null}
        </span>
      )
    },
    {
      id: "verdict",
      header: t("判定"),
      sortValue: item => draftFor(item).verdict,
      cell: item => (
        <LibrarySelect
          ariaLabel={t("判定")}
          value={draftFor(item).verdict}
          onChange={nextValue =>
            updateDraft(item, { verdict: nextValue as ReviewItem["verdict"] })
          }
          options={[
            { value: "pending", label: reviewVerdictLabel("pending") },
            { value: "pass", label: reviewVerdictLabel("pass") },
            { value: "fail", label: reviewVerdictLabel("fail") },
            { value: "uncertain", label: reviewVerdictLabel("uncertain") }
          ]}
        />
      )
    },
    {
      id: "score",
      header: t("评分"),
      sortValue: item => draftFor(item).score,
      cell: item => (
        <LibrarySelect
          ariaLabel={t("评分")}
          value={String(draftFor(item).score)}
          onChange={nextValue => updateDraft(item, { score: Number(nextValue) })}
          options={[
            { value: "0", label: t("未评分") },
            ...[1, 2, 3, 4, 5].map(value => ({ value: String(value), label: String(value) }))
          ]}
        />
      )
    },
    {
      id: "reviewer",
      header: t("评审员"),
      sortValue: item => draftFor(item).reviewer,
      cell: item => (
        <Input
          aria-label={t("评审员")}
          value={draftFor(item).reviewer}
          onChange={event => updateDraft(item, { reviewer: event.target.value })}
        />
      )
    },
    {
      id: "notes",
      header: t("备注"),
      sortValue: item => draftFor(item).notes,
      cell: item => {
        const draft = draftFor(item);
        return (
          <div className="review-output-fields">
            {reviewOutputProperties(session.review_config?.output_schema).map(([name, schema]) => {
              const value = draft.reviewOutput[name];
              const options = Array.isArray(schema.enum)
                ? schema.enum.filter((option): option is string => typeof option === "string")
                : [];
              const change = (next: unknown) => {
                updateDraft(item, {
                  reviewOutput: { ...draft.reviewOutput, [name]: next },
                  ...(name === "verdict" && typeof next === "string"
                    ? { verdict: next as ReviewItem["verdict"] }
                    : {}),
                  ...(name === "score" && typeof next === "number" ? { score: next } : {})
                });
              };
              if (options.length > 0) {
                return (
                  <label key={name}>
                    <span>{name}</span>
                    <LibrarySelect
                      ariaLabel={name}
                      value={typeof value === "string" ? value : ""}
                      onChange={change}
                      placeholder={t("请选择")}
                      options={[
                        { value: "", label: t("请选择") },
                        ...options.map(option => ({
                          value: option,
                          label:
                            name === "verdict" ? reviewVerdictLabel(option) : t(option)
                        }))
                      ]}
                    />
                  </label>
                );
              }
              if (schema.type === "boolean") {
                return (
                  <label key={name} className="checkbox-field">
                    <Checkbox
                      aria-label={name}
                      checked={value === true}
                      onCheckedChange={checked => change(checked === true)}
                    />
                    {name}
                  </label>
                );
              }
              if (schema.type === "number" || schema.type === "integer") {
                return (
                  <label key={name}>
                    <span>{name}</span>
                    <Input
                      aria-label={name}
                      type="number"
                      value={typeof value === "number" ? value : ""}
                      onChange={event =>
                        change(
                          event.target.value === "" ? undefined : Number(event.target.value)
                        )
                      }
                    />
                  </label>
                );
              }
              return (
                <label key={name}>
                  <span>{name}</span>
                  <Input
                    aria-label={name}
                    value={
                      typeof value === "string"
                        ? value
                        : value === undefined
                          ? ""
                          : String(value)
                    }
                    onChange={event => change(event.target.value)}
                  />
                </label>
              );
            })}
            <Input
              aria-label={t("备注")}
              placeholder={t("备注")}
              value={draft.notes}
              onChange={event => updateDraft(item, { notes: event.target.value })}
            />
          </div>
        );
      }
    },
    {
      id: "actions",
      header: t("操作"),
      sortable: false,
      align: "right",
      cell: item => (
        <ReviewRowActions
          runId={runId}
          session={session}
          item={item}
          draft={draftFor(item)}
          onDraftChange={patch => updateDraft(item, patch)}
          onSaved={() => markSaved(item.id)}
        />
      )
    }
  ];

  return (
    <div className="review-table resource-table-shell">
      <ResourceTable
        items={items}
        columns={columns}
        rowKey={item => item.id}
        selectAllLabel={t("评审项")}
        selectRowLabel={item => `${t("Case")} ${item.external_id}`}
        searchText={item => {
          const draft = draftFor(item);
          return [
            item.external_id,
            formatCell(item.input),
            formatCell(item.normalized_output),
            item.solution_name ?? "",
            draft.verdict,
            draft.reviewer,
            draft.notes,
            JSON.stringify(draft.reviewOutput)
          ];
        }}
        searchPlaceholder={t("搜索 Case、评审员或备注")}
        filters={[
          {
            id: "verdict",
            label: t("判定"),
            options: ["pending", "pass", "fail", "uncertain"].map(verdict => ({
              value: verdict,
              label: reviewVerdictLabel(verdict)
            })),
            value: item => draftFor(item).verdict
          },
          {
            id: "adjudication",
            label: t("需要仲裁"),
            options: [
              { value: true, label: t("是") },
              { value: false, label: t("否") }
            ],
            value: item =>
              (item.decisions ?? []).length > 1 &&
              item.final_verdict === undefined &&
              session.status === "open"
          }
        ]}
        initialSorting={{ columnId: "case", direction: "asc" }}
        preserveRow={item => dirtyIDs.has(item.id)}
        pageSize={10}
        noResultsContent={t("没有匹配的评审项")}
      />
    </div>
  );
}

type ReviewDraft = {
  verdict: ReviewItem["verdict"];
  score: number;
  reviewer: string;
  notes: string;
  reviewOutput: Record<string, unknown>;
  adjudicator: string;
  finalVerdict: "pass" | "fail" | "uncertain";
  dirty: boolean;
};

function reviewDraft(item: ReviewItem): ReviewDraft {
  return {
    verdict: item.verdict,
    score: item.score ?? 0,
    reviewer: item.reviewer,
    notes: item.notes,
    reviewOutput: item.final_review_output ?? item.review_output ?? {},
    adjudicator: item.adjudicator ?? "",
    finalVerdict: item.final_verdict ?? "uncertain",
    dirty: false
  };
}

function ReviewRowActions({
  runId,
  session,
  item,
  draft,
  onDraftChange,
  onSaved
}: {
  runId: string;
  session: ReviewSession;
  item: ReviewItem;
  draft: ReviewDraft;
  onDraftChange: (patch: Partial<ReviewDraft>) => void;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const update = useMutation({
    mutationFn: () =>
      api.updateReviewItem(runId, session.id, item.id, {
        verdict: draft.verdict,
        score: draft.score > 0 ? draft.score : undefined,
        reviewer: draft.reviewer,
        notes: draft.notes,
        review_output: draft.reviewOutput
      }),
    onSuccess: onSaved,
    onError: (reason) => setError(formatError(reason))
  });
  const adjudicate = useMutation({
    mutationFn: () =>
      api.adjudicateReviewItem(
        runId,
        session.id,
        item.id,
        draft.finalVerdict,
        draft.adjudicator,
        draft.reviewOutput
      ),
    onSuccess: onSaved,
    onError: (reason) => setError(formatError(reason))
  });
  const decisions = item.decisions ?? [];
  const needsAdjudication =
    decisions.length > 1 && item.final_verdict === undefined && session.status === "open";

  return (
    <div className="review-actions">
      <small className="cell-note">
        {decisions.length || (item.verdict === "pending" ? 0 : 1)} {t("条判定")}</small>
      <Button
        variant="quiet"
        pending={update.isPending}
        disabled={session.status === "completed" || update.isPending}
        onClick={() => update.mutate()}
      >
        {t("保存")}</Button>
      {needsAdjudication && (
        <>
          <LibrarySelect
            ariaLabel={t("最终裁决")}
            value={draft.finalVerdict}
            onChange={nextValue =>
              onDraftChange({ finalVerdict: nextValue as "pass" | "fail" | "uncertain" })
            }
            options={[
              { value: "pass", label: reviewVerdictLabel("pass") },
              { value: "fail", label: reviewVerdictLabel("fail") },
              { value: "uncertain", label: reviewVerdictLabel("uncertain") }
            ]}
          />
          <Input
            aria-label={t("仲裁人")}
            placeholder={t("仲裁人")}
            value={draft.adjudicator}
            onChange={event => onDraftChange({ adjudicator: event.target.value })}
          />
          <Button
            variant="quiet"
            pending={adjudicate.isPending}
            disabled={!draft.adjudicator.trim() || adjudicate.isPending}
            onClick={() => adjudicate.mutate()}
          >
            {t("仲裁")}</Button>
        </>
      )}
      {item.final_verdict && (
        <small className="cell-note">
          {t("最终：")}{reviewVerdictLabel(item.final_verdict)} · {item.adjudicator}
        </small>
      )}
      {error && <small className="cell-note error-copy">{error}</small>}
    </div>
  );
}

function reviewOutputProperties(
  schema?: Record<string, unknown>
): Array<[string, Record<string, unknown>]> {
  const properties = schema?.properties;
  if (!properties || typeof properties !== "object" || Array.isArray(properties)) return [];
  return Object.entries(properties).flatMap(([name, value]) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];
    return [[name, value as Record<string, unknown>]];
  });
}

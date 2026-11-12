import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardCheck, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "./api";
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
  if (items.length === 0) return <EmptyState text={t("评审项正在生成")} />;
  return (
    <div className="table-wrap review-table">
      <table>
        <thead>
          <tr>
            <th>{t("Case")}</th>
            <th>{t("输入")}</th>
            <th>{t("输出")}</th>
            <th>{t("判定")}</th>
            <th>{t("评分")}</th>
            <th>{t("评审员")}</th>
            <th>{t("备注")}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <ReviewRow
              key={item.id}
              runId={runId}
              session={session}
              item={item}
              onChanged={onChanged}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReviewRow({
  runId,
  session,
  item,
  onChanged
}: {
  runId: string;
  session: ReviewSession;
  item: ReviewItem;
  onChanged: () => void;
}) {
  const [verdict, setVerdict] = useState<ReviewItem["verdict"]>(item.verdict);
  const [score, setScore] = useState(item.score ?? 0);
  const [reviewer, setReviewer] = useState(item.reviewer);
  const [notes, setNotes] = useState(item.notes);
  const [reviewOutput, setReviewOutput] = useState<Record<string, unknown>>(
    item.final_review_output ?? item.review_output ?? {}
  );
  const [adjudicator, setAdjudicator] = useState(item.adjudicator ?? "");
  const [finalVerdict, setFinalVerdict] = useState<"pass" | "fail" | "uncertain">(
    item.final_verdict ?? "uncertain"
  );
  const [error, setError] = useState("");
  const update = useMutation({
    mutationFn: () =>
      api.updateReviewItem(runId, session.id, item.id, {
        verdict,
        score: score > 0 ? score : undefined,
        reviewer,
        notes,
        review_output: reviewOutput
      }),
    onSuccess: onChanged,
    onError: (reason) => setError(formatError(reason))
  });
  const adjudicate = useMutation({
    mutationFn: () =>
      api.adjudicateReviewItem(
        runId,
        session.id,
        item.id,
        finalVerdict,
        adjudicator,
        reviewOutput
      ),
    onSuccess: onChanged,
    onError: (reason) => setError(formatError(reason))
  });
  const decisions = item.decisions ?? [];
  const needsAdjudication =
    decisions.length > 1 && item.final_verdict === undefined && session.status === "open";

  return (
    <tr>
      <td className="mono">{item.external_id}</td>
      <td
        className="review-cell-truncate"
        title={formatCell(item.input)}
      >
        {formatCell(item.input)}
      </td>
      <td
        className="review-cell-truncate"
        title={formatCell(item.normalized_output)}
      >
        {formatCell(item.normalized_output)}
        {item.solution_name && <small className="cell-note">{item.solution_name}</small>}
      </td>
      <td>
        <LibrarySelect
          ariaLabel={t("判定")}
          value={verdict}
          onChange={(nextValue) => setVerdict(nextValue as ReviewItem["verdict"])}
          options={[
            { value: "pending", label: reviewVerdictLabel("pending") },
            { value: "pass", label: reviewVerdictLabel("pass") },
            { value: "fail", label: reviewVerdictLabel("fail") },
            { value: "uncertain", label: reviewVerdictLabel("uncertain") }
          ]}
        />
      </td>
      <td>
        <LibrarySelect
          ariaLabel={t("评分")}
          value={String(score)}
          onChange={(nextValue) => setScore(Number(nextValue))}
          options={[
            { value: "0", label: t("未评分") },
            ...[1, 2, 3, 4, 5].map((value) => ({
              value: String(value),
              label: String(value)
            }))
          ]}
        />
      </td>
      <td>
        <Input
          aria-label={t("评审员")}
          value={reviewer}
          onChange={(event) => setReviewer(event.target.value)}
        />
      </td>
      <td>
        <div className="review-output-fields">
          {reviewOutputProperties(session.review_config?.output_schema).map(([name, schema]) => {
            const value = reviewOutput[name];
            const options = Array.isArray(schema.enum)
              ? schema.enum.filter((item): item is string => typeof item === "string")
              : [];
            const change = (next: unknown) => {
              setReviewOutput((current) => ({ ...current, [name]: next }));
              if (name === "verdict" && typeof next === "string") {
                setVerdict(next as ReviewItem["verdict"]);
              }
              if (name === "score" && typeof next === "number") {
                setScore(next);
              }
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
                      ...options.map((option) => ({
                        value: option,
                        label:
                          name === "verdict"
                            ? reviewVerdictLabel(option)
                            : t(option)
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
                    checked={value === true}
                    onCheckedChange={(checked) => change(checked === true)}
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
                    onChange={(event) =>
                      change(event.target.value === "" ? undefined : Number(event.target.value))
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
                  value={typeof value === "string" ? value : value === undefined ? "" : String(value)}
                  onChange={(event) => change(event.target.value)}
                />
              </label>
            );
          })}
          <Input
            aria-label={t("备注")}
            placeholder={t("备注")}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>
        {error && <small className="cell-note error-copy">{error}</small>}
      </td>
      <td>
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
                value={finalVerdict}
                onChange={(nextValue) =>
                  setFinalVerdict(nextValue as "pass" | "fail" | "uncertain")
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
                value={adjudicator}
                onChange={(event) => setAdjudicator(event.target.value)}
              />
              <Button
                variant="quiet"
                pending={adjudicate.isPending}
                disabled={!adjudicator.trim() || adjudicate.isPending}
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
        </div>
      </td>
    </tr>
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

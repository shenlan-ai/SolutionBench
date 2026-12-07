import { ResourceEditorWorkspace } from "@/components/resource-editor-workspace";
import { HelpTooltip } from "@/components/help-tooltip";
import {
  Badge,
  Input,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Textarea
} from "@/components/shenlan-controls";
import { useResourceDetail } from "@/useResourceDetail";
import { ResourceDetailState } from "@/components/resource-detail-state";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  useAppNavigate,
  useAppPathname,
  useAppRouteParam
} from "@/shared/microfrontend/navigation";
import { normalizePathname } from "@/shared/microfrontend/routes";
import { Download, FileUp, Plus, RefreshCw, Rows3 } from "lucide-react";
import { useEffect, useState } from "react";

import { api } from "@/api";
import { DeleteResourceAction } from "@/components/resource-deletion";
import { DatasetEditor } from "@/components/resource-editors";
import { useResourceEditing } from "@/useResourceEditing";
import { FilePicker, LibrarySelect } from "@/components/library-controls";
import {
  ResourceTable,
  type ResourceTableColumn
} from "@/components/resource-table";
import { t, useI18n } from "@/i18n";
import { datasetVersionStatusLabel } from "@/labels";
import type { CaseRecord, Dataset, DatasetVersion, ImportSession } from "@/types";
import {
  Button,
  EmptyState,
  Field,
  formatCell,
  formatDate,
  formatError,
  formatReferenceOutput,
  InlineError,
  LoadingState
} from "@/ui";
import { HeaderCount, PageHeader, SelectionActionBar, WorkbenchSection } from "@/workbench";
import { useWorkspaceData } from "@/WorkspaceContext";
import { useDatasetCatalogSummaries, type DatasetCatalogSummary } from "@/dataset-catalog";

const supportedFormats = ["csv", "json", "jsonl", "parquet"];

export function DatasetsPage({ selectedId }: { selectedId?: string }) {
  useI18n();
  const navigate = useAppNavigate();
  const pathname = useAppPathname();
  const params = { datasetId: useAppRouteParam("datasetId") };
  const { datasets, datasetsLoading, invalidateDatasets } = useWorkspaceData({ datasets: true });
  const queryClient = useQueryClient();
  const [selectedDataset, setSelectedDataset] = useState<Dataset>();
  const [editorRevision, setEditorRevision] = useState(0);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [datasetName, setDatasetName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const creating = normalizePathname(pathname) === "/datasets/new";
  const detailID = creating ? undefined : selectedId ?? params.datasetId;
  const catalogSummaries = useDatasetCatalogSummaries(datasets);
  const editor = useResourceEditing(detailID);
  const routedDataset = useResourceDetail("dataset", detailID, datasets, api.dataset);
  const activeDataset = selectedDataset?.id === detailID ? selectedDataset : routedDataset.data;
  const closeDataset = () => {
    if (editor.saving) return;
    setSelectedDataset(undefined);
    if (selectedId ?? params.datasetId) void navigate({ to: "/datasets" });
  };
  const selectedDatasets = datasets.filter((dataset) => selectedKeys.has(dataset.id));
  const openDataset = (dataset: Dataset) => {
    void navigate({ to: "/datasets/$datasetId", params: { datasetId: dataset.id } });
  };

  const versions = useQuery({
    queryKey: ["dataset-versions", activeDataset?.id],
    queryFn: () => api.datasetVersions(activeDataset!.id),
    enabled: Boolean(activeDataset)
  });
  const createDataset = useMutation({
    mutationFn: () => api.createDataset({ name: datasetName, description }),
    onSuccess: (dataset) => {
      setDatasetName("");
      setDescription("");
      setError("");
      invalidateDatasets();
      setSelectedDataset(dataset);
      void navigate({ to: "/datasets/$datasetId", params: { datasetId: dataset.id } });
    },
    onError: (reason) => setError(formatError(reason))
  });

  return (
    <div className="page-stack">
      <PageHeader
        title={t("数据集与版本")}
        description={t(
          "管理可复用数据集，检查版本与用例。"
        )}
        meta={
          <HeaderCount loading={datasetsLoading}>
            {t("{count} 个数据集", { count: datasets.length })}
          </HeaderCount>
        }
        actions={
          <Button variant="primary" onClick={() => void navigate({ to: "/datasets/new" })}>
            <Plus size={15} />
            {t("新建数据集")}
          </Button>
        }
      />

      <WorkbenchSection title={t("数据集目录")} className="dataset-catalog">
        <SelectionActionBar visible={selectedDatasets.length > 0}>
            <span>{t("已选择 {count} 项", { count: selectedDatasets.length })}</span>
            <div className="selection-bar-actions">
              <Button variant="quiet" onClick={() => downloadDatasets(selectedDatasets)}>
                <Download size={14} />
                {t("导出选中")}
              </Button>
              <Button variant="ghost" onClick={() => setSelectedKeys(new Set())}>
                {t("清除选择")}
              </Button>
            </div>
        </SelectionActionBar>
        {datasetsLoading ? (
          <LoadingState text={t("正在加载数据集")} />
        ) : datasets.length === 0 ? (
          <EmptyState text={t("还没有数据集")} compact />
        ) : (
          <div className="resource-table-shell">
            <ResourceTable
              items={datasets}
              rowKey={(dataset) => dataset.id}
              onOpen={openDataset}
              selectedKeys={selectedKeys}
              onSelectedKeysChange={setSelectedKeys}
              selectAllLabel={t("选择全部数据集")}
              selectRowLabel={(dataset) =>
                t("选择数据集 {name}", { name: dataset.name })
              }
              openRowLabel={(dataset) =>
                t("编辑 {name}", { name: dataset.name })
              }
              searchText={(dataset) => [dataset.name, dataset.description]}
              searchPlaceholder={t("搜索名称或说明")}
              noResultsContent={t("没有匹配的数据集")}
              columns={[
                {
                  id: "name",
                  header: t("名称"),
                  className: "dataset-catalog-name",
                  primary: true,
                  sortValue: dataset => dataset.name,
                  help: dataset => ({ label: dataset.name, text: dataset.description || t("未提供说明") }),
                  cell: (dataset) => (
                    <span>
                      <span className="resource-cell-primary">{dataset.name}</span>
                    </span>
                  )
                },
                {
                  id: "latest-version",
                  header: t("最新版本"),
                  headerHelp: t("显示版本号最大的已发布版本；没有版本时显示暂无版本。"),
                  className: "dataset-catalog-version",
                  sortValue: dataset => catalogSummaries.get(dataset.id)?.version?.version ?? -1,
                  mobileCell: dataset => {
                    const summary = catalogSummaries.get(dataset.id);
                    return summary?.status === "ready" ? summary.version ? `v${summary.version.version}` : t("暂无版本") : t(summary?.status === "error" ? "加载失败" : "加载中");
                  },
                  cell: dataset => <CatalogVersion summary={catalogSummaries.get(dataset.id)} name={dataset.name} />
                },
                {
                  id: "case-count",
                  header: t("用例数"),
                  className: "dataset-catalog-count",
                  headerHelp: t("仅统计最新版本的 Case，不累加历史版本。"),
                  sortValue: dataset => catalogSummaries.get(dataset.id)?.version?.case_count ?? -1,
                  cell: (dataset) => {
                    const summary = catalogSummaries.get(dataset.id);
                    if (summary?.status === "loading") return <span aria-label={t("正在加载")}>—</span>;
                    if (summary?.status === "error") return <span aria-label={t("用例数暂不可用")}>—</span>;
                    return summary?.version ? summary.version.case_count : "—";
                  }
                },
                {
                  id: "created",
                  header: t("创建时间"),
                  className: "dataset-catalog-created",
                  sortValue: dataset => dataset.created_at,
                  cell: dataset => formatDate(dataset.created_at)
                }
              ]}
            />
          </div>
        )}
      </WorkbenchSection>

      <Sheet
        open={Boolean(detailID)}
        onOpenChange={(open) => {
          if (!open) closeDataset();
        }}
      >
        <SheetContent side="right" className="workbench-sheet detail-drawer-wide" closeDisabled={editor.saving}>
          <SheetHeader><SheetTitle>{activeDataset ? t("编辑数据集") : t("资源详情")}</SheetTitle></SheetHeader>
          {activeDataset ? <>
            <ResourceEditorWorkspace key={activeDataset.id} name={activeDataset.name} help={activeDataset.description || t("未提供说明")} saving={editor.saving}
              actions={<DeleteResourceAction resource={{ kind: "datasets", id: activeDataset.id }} name={activeDataset.name} onDeleted={closeDataset} />}
              contextLabel={t("数据版本")} context={<DatasetDetail dataset={activeDataset} versions={versions.data?.items ?? []} versionsLoading={versions.isLoading} versionsFetching={versions.isFetching} onRefresh={versions.refetch} queryClient={queryClient} onChanged={invalidateDatasets} />}>
              <DatasetEditor key={`${activeDataset.id}:${editorRevision}`} dataset={activeDataset} onSaving={editor.setSaving} onCancel={closeDataset} onSaved={dataset => {
                if (editor.current.current !== detailID) return;
                setSelectedDataset(dataset); setEditorRevision(revision => revision + 1); invalidateDatasets();
              }} />
            </ResourceEditorWorkspace>
          </> : <ResourceDetailState state={routedDataset} onClose={closeDataset} />}
        </SheetContent>
      </Sheet>

      <Sheet
        open={creating}
        onOpenChange={(open) => {
          if (!open) void navigate({ to: "/datasets" });
        }}
      >
        <SheetContent side="right" className="workbench-sheet workbench-sheet-compact">
          <SheetHeader>
            <SheetTitle help={t("Dataset 稳定身份与数据版本分开管理，便于跨 Task 复用。")}>{t("新建 Dataset")}</SheetTitle>
          </SheetHeader>
          <div className="sheet-form editor-form">
            <Field label={t("名称")} width="long">
              <Input
                value={datasetName}
                placeholder={t("例如：OCR 生产回归集")}
                onChange={(event) => setDatasetName(event.target.value)}
              />
            </Field>
            <Field label={t("说明")} wide>
              <Textarea
                value={description}
                placeholder={t("数据来源、业务范围与维护人")}
                onChange={(event) => setDescription(event.target.value)}
              />
            </Field>
            {error ? <InlineError>{error}</InlineError> : null}
            <div className="sheet-actions">
              
              <div className="help-heading editor-final-action"><Button
                variant="primary"
                pending={createDataset.isPending}
                disabled={!datasetName.trim() || createDataset.isPending}
                onClick={() => createDataset.mutate()}
              >
                <Plus size={15} />
                {t("创建 Dataset")}
              </Button><HelpTooltip label={t("保存说明")}>{t("创建后可以立即导入第一个版本。")}</HelpTooltip></div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function CatalogVersion({ summary, name }: { summary?: DatasetCatalogSummary; name: string }) {
  if (!summary || summary.status === "loading") return <span role="status">{t("加载中")}</span>;
  if (summary.status === "error") return <span className="dataset-catalog-recovery" onKeyDown={event => {
    event.stopPropagation();
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    summary.retry();
  }}>
    <span role="status">{t("加载失败")}</span>
    <Button type="button" variant="ghost" pending={summary.retrying} aria-label={t("重试读取 {name} 的版本", { name })}
      onClick={event => { event.stopPropagation(); summary.retry(); }}>
      <RefreshCw size={14} aria-hidden="true" />{t("重试")}
    </Button>
  </span>;
  return summary.version ? <span className="dataset-catalog-number">v{summary.version.version}</span> : <span>{t("暂无版本")}</span>;
}

function DatasetDetail({
  dataset,
  versions,
  versionsLoading,
  versionsFetching,
  onRefresh,
  queryClient,
  onChanged
}: {
  dataset: Dataset;
  versions: DatasetVersion[];
  versionsLoading: boolean;
  versionsFetching: boolean;
  onRefresh: () => Promise<unknown>;
  queryClient: ReturnType<typeof useQueryClient>;
  onChanged: () => void;
}) {
  const [selectedVersionId, setSelectedVersionID] = useState("");
  const [file, setFile] = useState<File>();
  const [format, setFormat] = useState("csv");
  const [idField, setIDField] = useState("id");
  const [labelField, setLabelField] = useState("");
  const [referenceFields, setReferenceFields] = useState("");
  const [sensitiveFields, setSensitiveFields] = useState("");
  const [retentionDays, setRetentionDays] = useState(0);
  const [importSession, setImportSession] = useState<ImportSession>();
  const [error, setError] = useState("");
  const activeVersion =
    versions.find((version) => version.id === selectedVersionId) ?? versions.at(-1);
  const cases = useQuery({
    queryKey: ["dataset-cases", activeVersion?.id],
    queryFn: () => api.cases(activeVersion!.id),
    enabled: Boolean(activeVersion)
  });
  const importFile = useMutation({
    mutationFn: () => {
      if (!file) throw new Error(t("请选择数据文件"));
      const body = new FormData();
      body.append("file", file);
      body.append("format", format);
      if (idField) body.append("id_field", idField);
      if (labelField) body.append("label_field", labelField);
      if (referenceFields) body.append("reference_fields", referenceFields);
      if (sensitiveFields) body.append("sensitive_fields", sensitiveFields);
      if (retentionDays > 0) body.append("retention_days", String(retentionDays));
      return api.importDataset(dataset.id, body);
    },
    onSuccess: (session) => {
      setImportSession(session);
      setIDField(session.schema.id_field || "id");
      setLabelField(session.schema.label_field ?? "");
      setReferenceFields((session.schema.reference_fields ?? []).join(","));
      setSensitiveFields((session.schema.sensitive_fields ?? []).join(","));
      setError("");
    },
    onError: (reason) => setError(formatError(reason))
  });
  const confirmImport = useMutation({
    mutationFn: () => {
      if (!importSession) throw new Error(t("没有待确认的导入"));
      return api.confirmImport(importSession.id, {
        id_field: idField,
        label_field: labelField,
        reference_fields: splitList(referenceFields),
        sensitive_fields: splitList(sensitiveFields),
        retention_days: retentionDays,
        fields: importSession.schema.fields,
        slice_candidates: importSession.schema.slice_candidates ?? [],
        data_card: {
          sensitive_fields: splitList(sensitiveFields),
          retention_days: retentionDays
        }
      });
    },
    onSuccess: (version) => {
      setImportSession(undefined);
      setFile(undefined);
      setSelectedVersionID(version.id);
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["dataset-versions", version.dataset_id] });
      onChanged();
    },
    onError: (reason) => setError(formatError(reason))
  });

  useEffect(() => {
    setImportSession(undefined);
    setSelectedVersionID("");
  }, [dataset.id]);

  return (
    <>
      <WorkbenchSection
        title={t("导入新版本")}
        className="dataset-import-section"
        action={
          <Badge variant="outline">
            <Rows3 size={12} />
            {activeVersion?.case_count ?? 0} {t("Case")}
          </Badge>
        }
      >
        <div className="import-toolbar">
          <FilePicker
            ariaLabel={t("数据文件")}
            accept=".csv,.json,.jsonl,.parquet"
            selectedNames={file ? [file.name] : []}
            onFilesChange={(files) => {
              const next = files[0];
              setFile(next);
              const inferred = next ? inferFormat(next.name) : undefined;
              if (inferred) setFormat(inferred);
            }}
          />
          <LibrarySelect
            ariaLabel={t("文件格式")}
            value={format}
            onChange={setFormat}
            options={supportedFormats.map((item) => ({
              value: item,
              label: item.toUpperCase()
            }))}
          />
          <Button
            variant="primary"
            pending={importFile.isPending}
            disabled={!file || importFile.isPending}
            onClick={() => importFile.mutate()}
          >
            <FileUp size={15} />
            {t("上传并预览")}
          </Button>
        </div>
        <div className="form-grid form-grid-4">
          <Field label={t("Case 主键")}>
            <Input value={idField} onChange={(event) => setIDField(event.target.value)} />
          </Field>
          <Field label={t("标签字段")}>
            <Input
              value={labelField}
              onChange={(event) => setLabelField(event.target.value)}
            />
          </Field>
          <Field label={t("参考字段")}>
            <Input
              value={referenceFields}
              placeholder="text, transcript"
              onChange={(event) => setReferenceFields(event.target.value)}
            />
          </Field>
          <Field label={t("保留天数")}>
            <Input
              type="number"
              min={0}
              value={retentionDays}
              onChange={(event) =>
                setRetentionDays(Math.max(0, Number(event.target.value)))
              }
            />
          </Field>
        </div>
        <Field label={t("敏感字段")} hint={t("使用逗号分隔")}>
          <Input
            value={sensitiveFields}
            placeholder="phone, email"
            onChange={(event) => setSensitiveFields(event.target.value)}
          />
        </Field>
        {importSession ? (
          <ImportReview
            session={importSession}
            confirming={confirmImport.isPending}
            onConfirm={() => confirmImport.mutate()}
          />
        ) : null}
        {error ? <InlineError>{error}</InlineError> : null}
      </WorkbenchSection>

      <WorkbenchSection
        title={t("版本与 Cases")}
        description={t("已有运行继续引用原版本，新的导入不会覆盖历史数据。")}
        action={
          <div className="inline-actions">
            <LibrarySelect
              ariaLabel={t("数据集版本")}
              value={activeVersion?.id ?? ""}
              onChange={setSelectedVersionID}
              placeholder={t("选择版本")}
              options={[
                { value: "", label: t("选择版本") },
                ...versions.map((version) => ({
                  value: version.id,
                  label: `v${version.version} · ${version.case_count} ${t("Case")}`
                }))
              ]}
            />
            <Button
              variant="quiet"
              aria-label={t("刷新数据版本")}
              pending={versionsFetching}
              disabled={versionsLoading || versionsFetching}
              onClick={onRefresh}
            >
              <RefreshCw size={14} />
            </Button>
          </div>
        }
      >
        {!activeVersion ? (
          <EmptyState text={t("还没有 DatasetVersion")} compact />
        ) : (
          <>
            <VersionLedger version={activeVersion} />
            <CaseTable cases={cases.data?.items ?? []} loading={cases.isLoading} />
          </>
        )}
      </WorkbenchSection>
    </>
  );
}

function ImportReview({
  session,
  confirming,
  onConfirm
}: {
  session: ImportSession;
  confirming: boolean;
  onConfirm: () => void;
}) {
  return (
    <div className="import-review">
      <header>
        <div>
          <strong>{t("确认导入 Schema")}</strong>
          <span>
            {session.filename} · {session.case_count} {t("Case")} ·{" "}
            {session.format.toUpperCase()}
          </span>
        </div>
        <Button variant="primary" pending={confirming} disabled={confirming} onClick={onConfirm}>
          {t("确认并生成版本")}
        </Button>
      </header>
      {session.errors.length > 0 ? (
        <div className="issue-list">
          {session.errors.slice(0, 6).map((item, index) => (
            <p key={`${item.code}-${index}`}>
              {item.row ? t("第 {row} 行 · ", { row: item.row }) : ""}
              {item.field ? `${item.field}: ` : ""}
              {item.message}
            </p>
          ))}
        </div>
      ) : null}
      <div className="field-chip-grid">
        {session.schema.fields.map((field) => (
          <div key={field.name} className="field-chip">
            <strong>{field.name}</strong>
            <span>{field.type}</span>
            <small>
              {field.nullable ? t("可空") : t("必填")} · {field.distinct} distinct
            </small>
          </div>
        ))}
      </div>
      <DataPreview rows={session.preview} />
    </div>
  );
}

function VersionLedger({ version }: { version: DatasetVersion }) {
  return (
    <dl className="detail-ledger">
      <div>
        <dt>{t("版本")}</dt>
        <dd>v{version.version}</dd>
      </div>
      <div>
        <dt>{t("Cases")}</dt>
        <dd>{version.case_count}</dd>
      </div>
      <div>
        <dt>{t("状态")}</dt>
        <dd>{datasetVersionStatusLabel(version.status)}</dd>
      </div>
      <div>
        <dt>{t("确认时间")}</dt>
        <dd>{formatDate(version.confirmed_at ?? version.created_at)}</dd>
      </div>
    </dl>
  );
}

function CaseTable({ cases, loading }: { cases: CaseRecord[]; loading: boolean }) {
  if (loading) return <LoadingState text={t("正在加载 Cases")} />;
  if (cases.length === 0) return <EmptyState text={t("该版本没有 Case")} compact />;
  const inputColumns = Array.from(new Set(cases.flatMap((item) => Object.keys(item.input)))).slice(
    0,
    5
  );
  const columns: ResourceTableColumn<CaseRecord>[] = [
    {
      id: "case",
      header: t("Case"),
      primary: true,
      sortValue: item => item.external_id,
      cell: item => <span className="mono">{item.external_id}</span>
    },
    ...inputColumns.map<ResourceTableColumn<CaseRecord>>(column => ({
      id: `input:${column}`,
      header: column,
      sortValue: item => serializedSortValue(item.input[column]),
      cell: item => formatCell(item.input[column])
    })),
    {
      id: "reference",
      header: t("参考数据"),
      sortValue: item => serializedSortValue(item.reference_output),
      cell: item => formatReferenceOutput(item.reference_output)
    },
    {
      id: "slices",
      header: t("切片"),
      sortValue: item => serializedSortValue(item.slices),
      cell: item => formatCell(item.slices)
    }
  ];
  return <div className="data-table-wrap dataset-cases-table">
    <ResourceTable
      items={cases}
      columns={columns}
      rowKey={item => item.id}
      selectAllLabel={t("数据版本 Cases")}
      selectRowLabel={item => `${t("Case")} ${item.external_id}`}
      searchText={item => [
        item.external_id,
        serializedSearchValue(item.input),
        serializedSearchValue(item.reference_output),
        serializedSearchValue(item.slices)
      ]}
      searchPlaceholder={t("搜索 Case、输入或参考数据")}
      pageSize={10}
      noResultsContent={t("没有匹配的 Case")}
    />
  </div>;
}

function DataPreview({ rows }: { rows: Array<Record<string, unknown>> }) {
  if (rows.length === 0) return <EmptyState text={t("没有预览行")} compact />;
  const previewRows = rows.slice(0, 8).map((values, index) => ({
    id: `preview-${index + 1}`,
    values
  }));
  const previewColumns = Array.from(
    new Set(previewRows.flatMap((row) => Object.keys(row.values)))
  ).slice(0, 8);
  const columns: ResourceTableColumn<(typeof previewRows)[number]>[] = previewColumns.map(
    column => ({
      id: `preview:${column}`,
      header: column,
      sortValue: row => serializedSortValue(row.values[column]),
      cell: row => formatCell(row.values[column])
    })
  );
  return <div className="data-table-wrap dataset-preview-table">
    <ResourceTable
      items={previewRows}
      columns={columns}
      rowKey={row => row.id}
      selectAllLabel={t("导入预览")}
      selectRowLabel={row => t("预览第 {row} 行", { row: row.id.slice(8) })}
      searchText={row => serializedSearchValue(row.values)}
      searchPlaceholder={t("搜索预览数据")}
      pageSize={8}
      noResultsContent={t("没有匹配的预览行")}
    />
  </div>;
}

function serializedSortValue(value: unknown) {
  return serializedSearchValue(value);
}

function serializedSearchValue(value: unknown) {
  if (value === undefined || value === null) return "";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

function downloadDatasets(datasets: Dataset[]) {
  const json = JSON.stringify(datasets, null, 2) + "\n";
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `datasets-${datasets.length}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function inferFormat(filename: string) {
  const extension = filename.split(".").pop()?.toLowerCase();
  return extension && supportedFormats.includes(extension) ? extension : undefined;
}

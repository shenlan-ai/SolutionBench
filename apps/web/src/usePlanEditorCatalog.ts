import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api";
import { useWorkspaceData } from "./WorkspaceContext";
import type { PlanEditorCatalog } from "./planEditing";

export function usePlanEditorCatalog(config: Record<string, unknown>) {
  const { tasks, datasets, solutions, tasksLoading, datasetsLoading, solutionsLoading, workspaceError } = useWorkspaceData({ tasks: true, datasets: true, solutions: true });
  const [datasetDraft, setDatasetDraft] = useState("");
  const versionID = typeof config.dataset_version_id === "string" ? config.dataset_version_id : "";
  const version = useQuery({ queryKey: ["dataset-version", versionID], queryFn: () => api.datasetVersion(versionID), enabled: !!versionID });
  const datasetID = versionID ? version.data?.dataset_id ?? "" : datasetDraft;
  const versions = useQuery({ queryKey: ["dataset-versions", datasetID], queryFn: () => api.datasetVersions(datasetID), enabled: !!datasetID });
  const evaluations = useQuery({ queryKey: ["evaluation-templates"], queryFn: () => api.evaluationTemplates() });
  const catalog: PlanEditorCatalog = {
    tasks, datasets, solutions, evaluations: evaluations.data?.items ?? [], datasetID, datasetVersion: version.data,
    versions: versions.data?.items ?? [],
    loading: tasksLoading || datasetsLoading || solutionsLoading || evaluations.isLoading || (!!versionID && version.isLoading) || (!!datasetID && versions.isLoading),
    error: workspaceError ?? version.error ?? versions.error ?? evaluations.error
  };
  return { catalog, setDatasetDraft };
}

import { useQueries } from "@tanstack/react-query";
import { useState } from "react";

import { api } from "./api";
import type { Dataset, DatasetVersion } from "./types";

export type DatasetCatalogSummary = {
  status: "loading" | "ready" | "error";
  retrying: boolean;
  version?: DatasetVersion;
  retry: () => void;
};

export function useDatasetCatalogSummaries(datasets: Dataset[]) {
  const [retries, setRetries] = useState<Set<string>>(() => new Set());
  return useQueries({
    queries: datasets.map((dataset) => ({
      queryKey: ["dataset-versions", dataset.id],
      queryFn: () => api.datasetVersions(dataset.id),
      enabled: Boolean(dataset.id)
    })),
    combine: (results) => {
      const summaries = new Map<string, DatasetCatalogSummary>();
      datasets.forEach((dataset, index) => {
        const result = results[index];
        const versions = result?.data?.items ?? [];
        const version = versions.reduce<DatasetVersion | undefined>((latest, candidate) => {
          if (!latest || candidate.version > latest.version) return candidate;
          return latest;
        }, undefined);
        summaries.set(dataset.id, {
          status: retries.has(dataset.id) ? "error" : result?.isPending ? "loading" : result?.isError ? "error" : "ready",
          retrying: retries.has(dataset.id),
          version,
          retry: () => {
            if (retries.has(dataset.id)) return;
            setRetries(current => new Set(current).add(dataset.id));
            void result.refetch().finally(() => setRetries(current => {
              const next = new Set(current); next.delete(dataset.id); return next;
            }));
          }
        });
      });
      return summaries;
    }
  });
}

export function matchesDataset(dataset: Dataset, query: string) {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return true;
  return `${dataset.name} ${dataset.description}`.toLocaleLowerCase().includes(normalized);
}

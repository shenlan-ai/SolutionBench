import { useQueries } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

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
  const launchedRetries = useRef(new Set<string>());
  const results = useQueries({
    queries: datasets.map((dataset) => ({
      queryKey: ["dataset-versions", dataset.id],
      queryFn: () => api.datasetVersions(dataset.id),
      enabled: Boolean(dataset.id)
    }))
  });

  useEffect(() => {
    for (const datasetID of retries) {
      if (launchedRetries.current.has(datasetID)) continue;
      const result = results[datasets.findIndex(dataset => dataset.id === datasetID)];
      if (!result) continue;
      launchedRetries.current.add(datasetID);
      void result.refetch().finally(() => {
        launchedRetries.current.delete(datasetID);
        setRetries(current => {
          if (!current.has(datasetID)) return current;
          const next = new Set(current);
          next.delete(datasetID);
          return next;
        });
      });
    }
  }, [datasets, results, retries]);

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
        setRetries(current => {
          if (current.has(dataset.id)) return current;
          return new Set(current).add(dataset.id);
        });
      }
    });
  });
  return summaries;
}

export function matchesDataset(dataset: Dataset, query: string) {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return true;
  return `${dataset.name} ${dataset.description}`.toLocaleLowerCase().includes(normalized);
}

import { useQuery } from "@tanstack/react-query";
import { APIError } from "./api";

export type ResourceDetailStatus = "idle" | "loading" | "ready" | "not-found" | "error";
export type ResourceDetailResult<T> = { data: T | undefined; status: ResourceDetailStatus; retry: () => void };

export function useResourceDetail<T extends { id: string }>(
  resource: string, id: string | undefined, items: T[], load: (id: string) => Promise<T>,
  key: (item: T) => string = item => item.id, waitForCatalog = false
): ResourceDetailResult<T> {
  const listed = items.find((item) => key(item) === id);
  const detail = useQuery({
    queryKey: [resource, id],
    queryFn: async () => {
      const value = await load(id!);
      if (key(value) !== id) throw new Error("Resource identity mismatch");
      return value;
    },
    enabled: Boolean(id) && !listed && !waitForCatalog,
    retry: false
  });
  const data = listed ?? (detail.data && key(detail.data) === id ? detail.data : undefined);
  const missing = detail.error instanceof APIError && (detail.error.status === 404 || (detail.error.status == null && detail.error.code === "not_found"));
  const status: ResourceDetailStatus = !id ? "idle" : data ? "ready" : waitForCatalog || detail.isFetching ? "loading" : detail.isError ? missing ? "not-found" : "error" : "loading";
  return { data, status, retry: () => { void detail.refetch(); } };
}

export function useTemplateDetail<T extends { id: string; version: string }>(
  resource: string, id: string | undefined, items: T[], load: (id: string, version: string) => Promise<T>, catalogLoading = false
) {
  return useResourceDetail(resource, id, items, reference => {
    const separator = reference.lastIndexOf("@");
    return separator < 0 ? load(reference, "") : load(reference.slice(0, separator), reference.slice(separator + 1));
  }, item => id?.includes("@") ? `${item.id}@${item.version}` : item.id, catalogLoading && !id?.includes("@"));
}

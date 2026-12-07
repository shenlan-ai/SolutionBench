import type {
  SlFileUploadItem,
  SlFileUploadSelectionDetail
} from "@shenlan/ui";

export function fileSelectionItems(
  files: File[],
  scope: string
): SlFileUploadItem[] {
  return files.map((file, index) => ({
    id: fileSelectionId(scope, index, file),
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    status: "queued"
  }));
}

export function mergeFileSelection(
  current: File[],
  incoming: File[],
  detail: SlFileUploadSelectionDetail,
  scope: string
): File[] {
  if (detail.mode === "add") return [...current, ...incoming];
  const index = detail.replacedId
    ? fileSelectionIndex(detail.replacedId, scope)
    : 0;
  if (index < 0 || index >= current.length) return incoming.slice(0, 1);
  return current.map((file, currentIndex) =>
    currentIndex === index ? incoming[0]! : file
  );
}

export function removeFileSelection(
  current: File[],
  itemId: string,
  scope: string
): File[] {
  const index = fileSelectionIndex(itemId, scope);
  return index >= 0
    ? current.filter((_, currentIndex) => currentIndex !== index)
    : current;
}

export function fileSelectionId(scope: string, index: number, file: File) {
  return `${scope}-file-${index}-${file.lastModified}-${file.name}`;
}

function fileSelectionIndex(itemId: string, scope: string) {
  const match = new RegExp(`^${escapeRegExp(scope)}-file-(\\d+)-`).exec(itemId);
  if (!match) return -1;
  const index = Number(match[1]);
  return Number.isInteger(index) && index >= 0 ? index : -1;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

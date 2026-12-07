import {
  SlTable,
  type SlFilterCondition,
  type SlFilterField,
  type SlFilterScalar,
  type SlFilterValue,
  type SlEntrance,
  type SlTableColumn,
  type SlTableQuery,
  type SlTableRow
} from "@shenlan/ui";
import { ChevronRight } from "lucide-react";
import {
  startTransition,
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { createPortal } from "react-dom";

import { t, translate, useI18n, type Language } from "../i18n";
import { Button } from "../ui";
import { rememberSheetReturnFocus } from "./shenlan-controls";
import { HelpTooltip } from "./help-tooltip";

export type ResourceTableColumn<T> = {
  id: string;
  header: string;
  headerHelp?: string;
  cell: (item: T) => ReactNode;
  mobileCell?: (item: T) => ReactNode;
  className?: string;
  align?: "left" | "right";
  primary?: boolean;
  help?: (item: T) => { label: string; text: string } | undefined;
  sortValue?: (item: T) => SortValue;
  searchable?: boolean;
  sortable?: boolean;
};

export type ResourceTableFilterOption = {
  value: SlFilterScalar;
  label: string;
  disabled?: boolean;
};

export type ResourceTableFilter<T> = {
  id: string;
  label: string;
  valueKind?: "select" | "text" | "number";
  multiple?: boolean;
  options?: readonly ResourceTableFilterOption[];
  value: (item: T) => SlFilterValue | null | undefined;
};

type SortValue = string | number | boolean | Date | null | undefined;

export function ResourceTable<T extends SlTableRow>(props: ResourceTableProps<T>) {
  const [surfaceReady, setSurfaceReady] = useState(() => !shouldDeferResourceTableMount());

  useEffect(() => {
    if (surfaceReady) return;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setSurfaceReady(true));
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [surfaceReady]);

  return surfaceReady ? (
    <ResourceTableSurface {...props} />
  ) : (
    <ResourceTableDeferred
      columnCount={props.columns.length}
      selectable={Boolean(props.selectedKeys && props.onSelectedKeysChange)}
      selectAllLabel={props.selectAllLabel}
    />
  );
}

function ResourceTableSurface<T extends SlTableRow>(props: ResourceTableProps<T>) {
  const {
    items,
    columns,
    rowKey,
    onOpen,
    selectedKeys,
    onSelectedKeysChange,
    selectAllLabel,
    selectRowLabel,
    openRowLabel,
    searchText,
    searchPlaceholder,
    filters = [],
    pageSize = 10,
    initialSorting = null,
    rowEntrance = "slide-up",
    preserveRow,
    noResultsContent,
    emptyContent,
    rowClassName,
    rowAttributes,
    rowActions
  } = props;
  const selectable = Boolean(selectedKeys && onSelectedKeysChange);
  const { language } = useI18n();
  const [contentReady, setContentReady] = useState(
    () => !shouldDeferResourceTableMount()
  );
  const [query, setQuery] = useState<SlTableQuery>(() =>
    createInitialQuery(pageSize, initialSorting)
  );
  const tableRef = useRef<HTMLDivElement>(null);
  const filterFields = useMemo(
    () => createFilterFields(filters, language),
    [filters, language]
  );
  const filteredItems = useMemo(
    () =>
      applyResourceTableQuery({
        items,
        query,
        columns,
        searchText,
        filters,
        preserveRow
      }),
    [columns, filters, items, preserveRow, query, searchText]
  );
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / query.pageSize));
  const activePage = Math.min(query.page, pageCount);
  const activeQuery = activePage === query.page ? query : { ...query, page: activePage };
  const pageItems = filteredItems.slice(
    (activePage - 1) * query.pageSize,
    activePage * query.pageSize
  );

  useEffect(() => {
    if (contentReady) return;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        startTransition(() => setContentReady(true));
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [contentReady]);

  useEffect(() => {
    if (activePage !== query.page) {
      setQuery(current => ({ ...current, page: activePage }));
    }
  }, [activePage, query.page]);

  useEffect(() => {
    setQuery(current =>
      current.pageSize === pageSize ? current : { ...current, page: 1, pageSize }
    );
  }, [pageSize]);

  useEffect(() => {
    const root = tableRef.current;
    if (!root) return;
    let frame = 0;

    const applyMetadata = () => {
      frame = 0;
      root
        .querySelectorAll<HTMLElement>(
          '[data-slot="table-head"] tr > th:first-child, [data-slot="table-body"] [data-slot="table-row"] > td:first-child'
        )
        .forEach(cell => {
          if (
            selectable &&
            !cell.hasAttribute("data-column-id") &&
            cell.querySelector('[data-slot="checkbox"]')
          ) {
            cell.classList.add("resource-select-column");
          }
        });
      if (selectable) {
        root
          .querySelector<HTMLElement>('[data-slot="table-head"] input[type="checkbox"]')
          ?.setAttribute("aria-label", selectAllLabel);
      }
      const itemsByRowId = new Map(items.map(item => [String(rowKey(item)), item]));
      root
        .querySelectorAll<HTMLElement>('[data-slot="table-body"] [data-slot="table-row"]')
        .forEach(row => {
          const item = itemsByRowId.get(row.dataset.rowId ?? "");
          if (!item) return;
          if (selectable) {
            row
              .querySelector<HTMLElement>('td:first-child input[type="checkbox"]')
              ?.setAttribute("aria-label", selectRowLabel(item));
          }
          const className = rowClassName?.(item);
          if (className) row.classList.add(...className.split(/\s+/).filter(Boolean));
          Object.entries(rowAttributes?.(item) ?? {}).forEach(([name, value]) => {
            if (value === undefined || value === null || value === false) {
              row.removeAttribute(name);
              return;
            }
            row.setAttribute(name, value === true ? "" : String(value));
          });
        });

      const classByColumn = new Map(
        columns.map(column => [
          column.id,
          [
            ...(column.className?.split(/\s+/).filter(Boolean) ?? []),
            column.primary ? "resource-primary-column" : "resource-secondary-column"
          ]
        ])
      );
      root.querySelectorAll<HTMLElement>("[data-column-id]").forEach(cell => {
        const classes = classByColumn.get(cell.dataset.columnId ?? "");
        if (classes) cell.classList.add(...classes);
      });
    };

    const scheduleMetadata = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(applyMetadata);
    };

    scheduleMetadata();
    const observer = new MutationObserver(scheduleMetadata);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [
    columns,
    items,
    rowAttributes,
    rowClassName,
    rowKey,
    selectable,
    selectAllLabel,
    selectRowLabel
  ]);

  const tableColumns = useMemo<Array<SlTableColumn<T>>>(() => {
    return columns.map(column => ({
      id: column.id,
      header:
        column.headerHelp ? (
          <span className="help-heading">
            {column.header}
            <TableHeaderHelp label={column.header}>{column.headerHelp}</TableHeaderHelp>
          </span>
        ) : (
          column.header
        ),
      cell: item => (
        <ResourceTableCell
          item={item}
          column={column}
          columns={columns}
          onOpen={onOpen}
          openRowLabel={openRowLabel}
        />
      ),
      align: column.align === "right" ? "end" : "start",
      sortable: column.sortable !== false
    }));
  }, [columns, onOpen, openRowLabel]);

  return (
    <SlTable
      ref={tableRef}
      mode="remote"
      className={[
        "resource-data-table",
        columns.some(column => column.primary) ? "has-primary-column" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      rowEntrance={rowEntrance}
      motionPreset="precision"
      loading={!contentReady}
      aria-label={selectAllLabel}
      caption={selectAllLabel}
      data={contentReady ? pageItems : []}
      columns={tableColumns}
      rowKey={item => rowKey(item)}
      selectable={selectable}
      selectedRowIds={selectedKeys ? Array.from(selectedKeys) : undefined}
      query={activeQuery}
      pageCount={pageCount}
      searchable
      searchPlaceholder={searchPlaceholder ?? t("搜索表格")}
      filterFields={filterFields}
      onQueryChange={next => {
        startTransition(() => setQuery(next));
      }}
      onSelectedRowIdsChange={ids => onSelectedKeysChange?.(new Set(ids))}
      noResultsContent={noResultsContent ?? t("没有匹配的结果")}
      emptyContent={emptyContent ?? selectAllLabel}
      rowActions={rowActions}
    />
  );
}

type ResourceTableCellProps<T extends SlTableRow> = {
  item: T;
  column: ResourceTableColumn<T>;
  columns: Array<ResourceTableColumn<T>>;
  onOpen?: (item: T, trigger?: HTMLElement) => void;
  openRowLabel?: (item: T) => string;
};

function ResourceTableCellInner<T extends SlTableRow>({
  item,
  column,
  columns,
  onOpen,
  openRowLabel
}: ResourceTableCellProps<T>) {
  if (!column.primary || !onOpen) {
    return column.cell(item);
  }

  const summaryColumns = columns.filter(candidate => !candidate.primary).slice(0, 2);
  const help = column.help?.(item);
  return (
    <div className="resource-name-with-help">
      <Button
        type="button"
        variant="ghost"
        className="resource-name-button"
        aria-label={openRowLabel?.(item)}
        onClick={event => {
          rememberSheetReturnFocus(event.currentTarget);
          onOpen(item, event.currentTarget);
        }}
      >
        <span className="resource-name-button-label">
          {column.cell(item)}
          <span className="resource-mobile-summary">
            {summaryColumns.map(summary => (
              <span key={summary.id}>
                <span className="resource-mobile-summary-label">{summary.header} </span>
                {(summary.mobileCell ?? summary.cell)(item)}
              </span>
            ))}
          </span>
        </span>
        <ChevronRight
          className="resource-name-button-chevron"
          size={14}
          aria-hidden="true"
        />
      </Button>
      {help ? <HelpTooltip label={help.label}>{help.text}</HelpTooltip> : null}
    </div>
  );
}

const ResourceTableCell = memo(ResourceTableCellInner) as typeof ResourceTableCellInner;

function ResourceTableDeferred({
  columnCount,
  selectable,
  selectAllLabel
}: {
  columnCount: number;
  selectable: boolean;
  selectAllLabel: string;
}) {
  const gridTemplateColumns = `repeat(${Math.max(1, columnCount + Number(selectable))}, minmax(0, 1fr))`;
  return (
    <div
      className="resource-table-deferred"
      role="status"
      aria-label={selectAllLabel}
      aria-busy="true"
      data-slot="table-deferred"
    >
      <div className="resource-table-deferred-toolbar" aria-hidden="true" />
      <div
        className="resource-table-deferred-grid"
        style={{ gridTemplateColumns }}
        aria-hidden="true"
      >
        {Array.from({ length: columnCount + Number(selectable) }, (_, index) => (
          <span className="resource-table-deferred-head" key={`head-${index}`} />
        ))}
        {Array.from({ length: 3 }, (_, rowIndex) =>
          Array.from({ length: columnCount + Number(selectable) }, (_, columnIndex) => (
            <span
              className="resource-table-deferred-cell"
              key={`cell-${rowIndex}-${columnIndex}`}
            />
          ))
        )}
      </div>
    </div>
  );
}

function TableHeaderHelp({ label, children }: { label: string; children: ReactNode }) {
  const markerRef = useRef<HTMLSpanElement>(null);
  const [portalTarget, setPortalTarget] = useState<HTMLTableCellElement | null>(null);

  useLayoutEffect(() => {
    setPortalTarget(markerRef.current?.closest("th") ?? null);
  }, []);

  return (
    <>
      <span ref={markerRef} hidden aria-hidden="true" />
      {portalTarget
        ? createPortal(<HelpTooltip label={label}>{children}</HelpTooltip>, portalTarget)
        : null}
    </>
  );
}

type ResourceTableProps<T> = {
  items: T[];
  columns: Array<ResourceTableColumn<T>>;
  rowKey: (item: T) => string;
  onOpen?: (item: T, trigger?: HTMLElement) => void;
  selectedKeys?: Set<string>;
  onSelectedKeysChange?: (keys: Set<string>) => void;
  selectAllLabel: string;
  selectRowLabel: (item: T) => string;
  openRowLabel?: (item: T) => string;
  searchText?: (item: T) => string | readonly string[];
  searchPlaceholder?: string;
  filters?: readonly ResourceTableFilter<T>[];
  pageSize?: number;
  initialSorting?: SlTableQuery["sorting"];
  rowEntrance?: SlEntrance;
  preserveRow?: (item: T) => boolean;
  noResultsContent?: ReactNode;
  emptyContent?: ReactNode;
  rowClassName?: (item: T) => string | undefined;
  rowAttributes?: (
    item: T
  ) => Record<string, string | number | boolean | null | undefined>;
  rowActions?: (item: T) => ReactNode;
};

type ApplyResourceTableQueryOptions<T> = {
  items: T[];
  query: SlTableQuery;
  columns: Array<ResourceTableColumn<T>>;
  searchText?: (item: T) => string | readonly string[];
  filters: readonly ResourceTableFilter<T>[];
  preserveRow?: (item: T) => boolean;
};

export function applyResourceTableQuery<T>({
  items,
  query,
  columns,
  searchText,
  filters,
  preserveRow
}: ApplyResourceTableQueryOptions<T>) {
  if (preserveRow && items.some(item => preserveRow(item))) {
    return items;
  }
  const normalizedSearch = query.search.trim().toLocaleLowerCase();
  const filtered = items.filter(item => {
    if (normalizedSearch && !searchableText(item, columns, searchText).includes(normalizedSearch)) {
      return false;
    }
    return query.filters.every(condition => matchesFilter(item, condition, filters));
  });
  if (!query.sorting) return filtered;

  const column = columns.find(candidate => candidate.id === query.sorting?.columnId);
  if (!column) return filtered;
  const direction = query.sorting.direction === "desc" ? -1 : 1;
  return [...filtered].sort((left, right) => {
    const leftValue = resolveSortValue(left, column);
    const rightValue = resolveSortValue(right, column);
    if (leftValue === null || leftValue === undefined) {
      return rightValue === null || rightValue === undefined ? 0 : 1;
    }
    if (rightValue === null || rightValue === undefined) return -1;
    return compareSortValues(leftValue, rightValue) * direction;
  });
}

function createInitialQuery(
  pageSize: number,
  sorting: SlTableQuery["sorting"]
): SlTableQuery {
  return {
    search: "",
    filters: [],
    sorting,
    page: 1,
    pageSize: Math.max(1, Math.floor(pageSize))
  };
}

function createFilterFields<T>(
  filters: readonly ResourceTableFilter<T>[],
  language: Language
): SlFilterField[] {
  return filters.map(filter => {
    const valueKind = filter.valueKind ?? (filter.options?.length ? "select" : "text");
    return {
      id: filter.id,
      label: filter.label,
      valueKind,
      multiple: filter.multiple,
      options: filter.options,
      operators:
        valueKind === "select"
          ? [{ id: "is", label: translate(language, "等于") }]
          : valueKind === "number"
            ? [
                { id: "is", label: translate(language, "等于") },
                { id: "greater-than", label: translate(language, "大于") },
                { id: "less-than", label: translate(language, "小于") }
              ]
            : [{ id: "contains", label: translate(language, "包含") }]
    };
  });
}

function searchableText<T>(
  item: T,
  columns: Array<ResourceTableColumn<T>>,
  searchText?: (item: T) => string | readonly string[]
) {
  const explicit = searchText?.(item);
  const values =
    explicit === undefined
      ? columns
          .filter(column => column.searchable !== false)
          .map(column => reactNodeText(column.cell(item)))
      : Array.isArray(explicit)
        ? explicit
        : [explicit];
  return values.join(" ").toLocaleLowerCase();
}

function matchesFilter<T>(
  item: T,
  condition: SlFilterCondition,
  filters: readonly ResourceTableFilter<T>[]
) {
  const filter = filters.find(candidate => candidate.id === condition.fieldId);
  if (!filter || isEmptyFilterValue(condition.value)) return true;
  const actual = filter.value(item);
  if (actual === null || actual === undefined) return false;
  return compareFilterValues(actual, condition.value, condition.operatorId);
}

function compareFilterValues(
  actual: SlFilterValue,
  expected: SlFilterValue,
  operatorId: string
) {
  if (operatorId === "greater-than") return Number(actual) > Number(expected);
  if (operatorId === "less-than") return Number(actual) < Number(expected);
  if (operatorId === "contains") {
    return String(actual).toLocaleLowerCase().includes(String(expected).toLocaleLowerCase());
  }
  if (isFilterArray(actual)) {
    return arrayValues(expected).some(value =>
      actual.some(candidate => scalarEquals(candidate, value))
    );
  }
  return arrayValues(expected).some(value => scalarEquals(actual, value));
}

function isEmptyFilterValue(value: SlFilterValue) {
  if (isFilterArray(value)) return value.length === 0;
  return typeof value === "string" ? value.trim().length === 0 : value === undefined || value === null;
}

function arrayValues(value: SlFilterValue): SlFilterScalar[] {
  return isFilterArray(value) ? [...value] : [value];
}

function isFilterArray(value: SlFilterValue): value is readonly SlFilterScalar[] {
  return Array.isArray(value);
}

function scalarEquals(left: SlFilterScalar, right: SlFilterScalar) {
  return typeof left === typeof right ? left === right : String(left) === String(right);
}

function resolveSortValue<T>(item: T, column: ResourceTableColumn<T>): SortValue {
  if (column.sortValue) return column.sortValue(item);
  if (item && typeof item === "object" && column.id in item) {
    const value = (item as Record<string, unknown>)[column.id];
    if (isSortValue(value)) return value;
  }
  return reactNodeText(column.cell(item));
}

function compareSortValues(left: SortValue, right: SortValue) {
  if (left === right) return 0;
  if (left instanceof Date && right instanceof Date) return left.getTime() - right.getTime();
  if (typeof left === "number" && typeof right === "number") return left - right;
  if (typeof left === "boolean" && typeof right === "boolean") return Number(left) - Number(right);
  return String(left).localeCompare(String(right), undefined, {
    numeric: true,
    sensitivity: "base"
  });
}

function isSortValue(value: unknown): value is SortValue {
  return (
    value === null ||
    value === undefined ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean" ||
    value instanceof Date
  );
}

function reactNodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(reactNodeText).join(" ");
  if (typeof node === "object" && "props" in node) {
    return reactNodeText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return "";
}

function shouldDeferResourceTableMount() {
  return typeof window !== "undefined" && import.meta.env.MODE !== "test";
}

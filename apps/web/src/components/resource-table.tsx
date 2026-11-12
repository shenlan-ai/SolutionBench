import { SlTable, type SlTableColumn, type SlTableRow } from "@shenlan/ui";
import { ChevronRight } from "lucide-react";
import { startTransition, useEffect, useRef, useState, type ReactNode } from "react";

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
};

export function ResourceTable<T extends SlTableRow>(props: ResourceTableProps<T>) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    const frame = window.requestAnimationFrame(() => {
      startTransition(() => setReady(true));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [ready]);

  if (!ready) {
    return <ResourceTablePlaceholder {...props} />;
  }

  return <ResourceTableImpl {...props} />;
}

type ResourceTableProps<T extends SlTableRow> = {
  items: T[];
  columns: Array<ResourceTableColumn<T>>;
  rowKey: (item: T) => string;
  onOpen?: (item: T, trigger?: HTMLElement) => void;
  selectedKeys?: Set<string>;
  onSelectedKeysChange?: (keys: Set<string>) => void;
  selectAllLabel: string;
  selectRowLabel: (item: T) => string;
  openRowLabel?: (item: T) => string;
};

function ResourceTablePlaceholder<T extends SlTableRow>({
  items,
  columns,
  selectedKeys,
  selectAllLabel
}: ResourceTableProps<T>) {
  const selectable = Boolean(selectedKeys);
  return (
    <div
      className="resource-data-table resource-table-deferred"
      data-slot="table"
      data-state="loading"
      data-loading="true"
      aria-label={selectAllLabel}
      aria-busy="true"
    >
      <div className="resource-table-deferred-scroller" data-slot="table-scroller">
        <table>
          <thead data-slot="table-head">
            <tr>
              {selectable ? <th aria-hidden="true" /> : null}
              {columns.map(column => <th key={column.id} aria-hidden="true" />)}
            </tr>
          </thead>
          <tbody data-slot="table-body" aria-hidden="true">
            {Array.from({ length: Math.max(1, Math.min(items.length, 3)) }, (_, index) => (
              <tr key={index} data-slot="table-row">
                {selectable ? <td /> : null}
                {columns.map(column => <td key={column.id} />)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ResourceTableImpl<T extends SlTableRow>({
  items,
  columns,
  rowKey,
  onOpen,
  selectedKeys,
  onSelectedKeysChange,
  selectAllLabel,
  selectRowLabel,
  openRowLabel
}: ResourceTableProps<T>) {
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = tableRef.current;
    if (!root) return;
    let frame = 0;

    const applySelectionLabels = () => {
      frame = 0;
      root
        .querySelectorAll<HTMLElement>(
          '[data-slot="table-head"] tr > th:first-child, [data-slot="table-body"] [data-slot="table-row"] > td:first-child'
        )
        .forEach(cell => {
          if (cell.querySelector('[data-slot="checkbox"]')) {
            cell.classList.add("resource-select-column");
          }
        });
      root
        .querySelector<HTMLElement>('[data-slot="table-head"] input[type="checkbox"]')
        ?.setAttribute("aria-label", selectAllLabel);
      const itemsByRowId = new Map(items.map(item => [String(rowKey(item)), item]));
      root
        .querySelectorAll<HTMLElement>('[data-slot="table-body"] [data-slot="table-row"]')
        .forEach(row => {
          const item = itemsByRowId.get(row.dataset.rowId ?? "");
          if (!item) return;
          row
            .querySelector<HTMLElement>('input[type="checkbox"]')
            ?.setAttribute("aria-label", selectRowLabel(item));
        });
    };

    const scheduleSelectionLabels = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(applySelectionLabels);
    };

    scheduleSelectionLabels();
    const observer = new MutationObserver(scheduleSelectionLabels);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [items, rowKey, selectAllLabel, selectRowLabel]);

  useEffect(() => {
    const classByColumn = new Map(
      columns
        .map(column => [
          column.id,
          [
            ...(column.className?.split(/\s+/).filter(Boolean) ?? []),
            column.primary ? "resource-primary-column" : "resource-secondary-column"
          ]
        ])
    );
    tableRef.current
      ?.querySelectorAll<HTMLElement>("[data-column-id]")
      .forEach(cell => {
        const classes = classByColumn.get(cell.dataset.columnId ?? "");
        if (classes) cell.classList.add(...classes);
      });
  }, [columns]);

  useEffect(() => {
    const scroller = tableRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-scroller"]'
    );
    if (!scroller) return;
    let frame = 0;

    const syncKeyboardTabStop = () => {
      frame = 0;
      const scrollable = scroller.scrollWidth > scroller.clientWidth + 1;
      const nextTabIndex = scrollable ? 0 : -1;
      const nextScrollable = String(scrollable);
      if (scroller.tabIndex !== nextTabIndex) scroller.tabIndex = nextTabIndex;
      if (scroller.dataset.scrollable !== nextScrollable) {
        scroller.dataset.scrollable = nextScrollable;
      }
    };

    const scheduleKeyboardTabStop = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(syncKeyboardTabStop);
    };

    scheduleKeyboardTabStop();
    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(scheduleKeyboardTabStop);
    observer.observe(scroller);
    const table = scroller.querySelector("table");
    if (table) observer.observe(table);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [columns, items]);

  const selectable = Boolean(selectedKeys && onSelectedKeysChange);
  const summaryColumns = columns.filter(column => !column.primary).slice(0, 2);
  const tableColumns: Array<SlTableColumn<T>> = columns.map(column => ({
    id: column.id,
    header:
      column.headerHelp ? (
        <span className="help-heading">
          {column.header}
          <HelpTooltip label={column.header}>{column.headerHelp}</HelpTooltip>
        </span>
      ) : (
        column.header
      ),
    cell: item =>
      column.primary && onOpen ? (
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
          {column.help?.(item) ? (
            <HelpTooltip label={column.help(item)!.label}>
              {column.help(item)!.text}
            </HelpTooltip>
          ) : null}
        </div>
      ) : (
        column.cell(item)
      ),
    align: column.align === "right" ? "end" : "start"
  }));

  return (
    <SlTable
      ref={tableRef}
      className={[
        "resource-data-table",
        columns.some(column => column.primary) ? "has-primary-column" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      rowEntrance="slide-up"
      motionPreset="precision"
      aria-label={selectAllLabel}
      caption={selectAllLabel}
      data={items}
      columns={tableColumns}
      rowKey={item => rowKey(item)}
      selectable={selectable}
      selectedRowIds={selectedKeys ? Array.from(selectedKeys) : undefined}
      pageSize={Math.max(1, items.length)}
      onSelectedRowIdsChange={ids => onSelectedKeysChange?.(new Set(ids))}
      emptyContent={selectAllLabel}
    />
  );
}

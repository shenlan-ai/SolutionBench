import { Checkbox, Table } from "@heroui/react";
import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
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

export function ResourceTable<T>({
  items,
  columns,
  rowKey,
  onOpen,
  selectedKeys,
  onSelectedKeysChange,
  selectAllLabel,
  selectRowLabel,
  openRowLabel
}: {
  items: T[];
  columns: Array<ResourceTableColumn<T>>;
  rowKey: (item: T) => string;
  onOpen?: (item: T, trigger?: HTMLElement) => void;
  selectedKeys?: Set<string>;
  onSelectedKeysChange?: (keys: Set<string>) => void;
  selectAllLabel: string;
  selectRowLabel: (item: T) => string;
  openRowLabel?: (item: T) => string;
}) {
  const [entering, setEntering] = useState(false);
  const entranceStarted = useRef(false);
  useEffect(() => {
    if (items.length === 0 || entranceStarted.current) return;
    entranceStarted.current = true;
    setEntering(true);
    const timeout = window.setTimeout(() => setEntering(false), 1000);
    return () => window.clearTimeout(timeout);
  }, [items.length]);
  const selectable = Boolean(selectedKeys && onSelectedKeysChange);
  const summaryColumns = columns.filter((column) => !column.primary).slice(0, 2);

  return (
    <Table
      className="resource-data-table"
      data-motion-enter={entering ? "true" : undefined}
    >
      <Table.ScrollContainer
        onFocusCapture={(event) => {
          const row = event.target;
          if (
            !(row instanceof HTMLElement) ||
            row.getAttribute("data-slot") !== "table-row"
          ) {
            return;
          }
          row
            .querySelector<HTMLElement>("[data-focus-return-target]")
            ?.focus({ preventScroll: true });
        }}
      >
        <Table.Content
          aria-label={selectAllLabel}
          selectionMode={selectable ? "multiple" : "none"}
          selectedKeys={selectedKeys}
          onSelectionChange={(keys) => {
            if (!onSelectedKeysChange) return;
            onSelectedKeysChange(
              keys === "all"
                ? new Set(items.map(rowKey))
                : new Set(Array.from(keys, (key) => String(key)))
            );
          }}
        >
          <Table.Header>
            {selectable ? (
              <Table.Column className="resource-select-column">
                <span className="table-checkbox">
                  <Checkbox
                    slot="selection"
                    aria-label={selectAllLabel}
                  >
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                    </Checkbox.Content>
                  </Checkbox>
                </span>
              </Table.Column>
            ) : null}
            {columns.map((column) => (
              <Table.Column
                key={column.id}
                isRowHeader={column.primary}
                className={[
                  column.primary ? "resource-primary-column" : "resource-secondary-column",
                  column.className
                ]
                  .filter(Boolean)
                  .join(" ")}
                data-align="center"
                >
                {column.headerHelp ? <span className="help-heading">{column.header}<HelpTooltip label={column.header}>{column.headerHelp}</HelpTooltip></span> : column.header}
              </Table.Column>
            ))}
          </Table.Header>
          <Table.Body>
            {items.map((item) => {
              const key = rowKey(item);
              return (
                <Table.Row
                  key={key}
                  id={key}
                  data-selected={selectedKeys?.has(key) ? "true" : undefined}
                  onAction={onOpen ? () => onOpen(item) : undefined}
                >
                  {selectable ? (
                    <Table.Cell className="resource-select-column">
                      <span
                        className="table-checkbox"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Checkbox
                          slot="selection"
                          aria-label={selectRowLabel(item)}
                        >
                          <Checkbox.Content>
                            <Checkbox.Control>
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                          </Checkbox.Content>
                        </Checkbox>
                      </span>
                    </Table.Cell>
                  ) : null}
                  {columns.map((column) => (
                    <Table.Cell
                      key={column.id}
                      className={[
                        column.primary ? "resource-primary-column" : "resource-secondary-column",
                        column.className
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      data-align="center"
                      aria-label={
                        column.primary && openRowLabel
                          ? openRowLabel(item)
                          : undefined
                      }
                    >
                      {column.primary && onOpen ? (
                        <div className="resource-name-with-help"><button
                          type="button"
                          className="resource-name-button"
                          aria-label={openRowLabel?.(item)}
                          onClick={(event) => {
                            event.stopPropagation();
                            onOpen(item, event.currentTarget);
                          }}
                        >
                          <span className="resource-name-button-label">
                            {column.cell(item)}
                            <span className="resource-mobile-summary">
                              {summaryColumns.map((summary) => (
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
                        </button>{column.help?.(item) ? <HelpTooltip label={column.help(item)!.label}>{column.help(item)!.text}</HelpTooltip> : null}</div>
                      ) : (
                        column.cell(item)
                      )}
                    </Table.Cell>
                  ))}
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

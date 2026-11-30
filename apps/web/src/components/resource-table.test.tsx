import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { EditableFieldList } from "./editable-field-list";
import {
  ResourceTable,
  applyResourceTableQuery,
  type ResourceTableColumn,
  type ResourceTableFilter
} from "./resource-table";

type TestRow = {
  id: string;
  name: string;
  status: "saved" | "draft";
  score: number;
};

const items: TestRow[] = [
  { id: "alpha", name: "Alpha", status: "saved", score: 40 },
  { id: "beta", name: "Beta", status: "draft", score: 90 },
  { id: "gamma", name: "Gamma", status: "saved", score: 70 },
  { id: "delta", name: "Delta", status: "saved", score: 20 }
];

const columns: Array<ResourceTableColumn<TestRow>> = [
  {
    id: "name",
    header: "名称",
    primary: true,
    cell: item => item.name,
    sortValue: item => item.name
  },
  {
    id: "status",
    header: "状态",
    cell: item => item.status
  },
  {
    id: "score",
    header: "分数",
    align: "right",
    cell: item => item.score,
    sortValue: item => item.score
  }
];

const filters: Array<ResourceTableFilter<TestRow>> = [
  {
    id: "status",
    label: "状态",
    options: [
      { value: "saved", label: "已保存" },
      { value: "draft", label: "草稿" }
    ],
    value: item => item.status
  },
  {
    id: "score",
    label: "分数",
    valueKind: "number",
    value: item => item.score
  }
];

function TableFixture({ data = items, pageSize = 10 }: { data?: TestRow[]; pageSize?: number }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  return (
    <ResourceTable
      items={data}
      columns={columns}
      rowKey={item => item.id}
      selectedKeys={selected}
      onSelectedKeysChange={setSelected}
      selectAllLabel="测试表格"
      selectRowLabel={item => `选择 ${item.name}`}
      searchText={item => [item.name, item.status]}
      filters={filters}
      pageSize={pageSize}
      rowEntrance="none"
    />
  );
}

describe("ResourceTable native query adapter", () => {
  it("applies search, typed filters and sorting before rendering", () => {
    const result = applyResourceTableQuery({
      items,
      columns,
      filters,
      query: {
        search: "a",
        filters: [
          {
            id: "condition-status",
            fieldId: "status",
            operatorId: "is",
            value: "saved"
          },
          {
            id: "condition-score",
            fieldId: "score",
            operatorId: "greater-than",
            value: 30
          }
        ],
        sorting: { columnId: "score", direction: "desc" },
        page: 1,
        pageSize: 10
      }
    });

    expect(result.map(item => item.id)).toEqual(["gamma", "alpha"]);
  });

  it("keeps the complete editable row set while a draft exists", () => {
    const result = applyResourceTableQuery({
      items,
      columns,
      filters,
      preserveRow: item => item.status === "draft",
      query: {
        search: "no-match",
        filters: [{
          id: "condition-status",
          fieldId: "status",
          operatorId: "is",
          value: "saved"
        }],
        sorting: { columnId: "score", direction: "desc" },
        page: 1,
        pageSize: 10
      }
    });

    expect(result.map(item => item.id)).toEqual(["alpha", "beta", "gamma", "delta"]);
  });

  it("keeps missing sort values after populated values in both directions", () => {
    type SortRow = Omit<TestRow, "score"> & { score: number | null };
    const rows: SortRow[] = [
      { id: "alpha", name: "Alpha", status: "saved", score: null },
      { id: "beta", name: "Beta", status: "draft", score: 90 },
      { id: "gamma", name: "Gamma", status: "saved", score: 70 }
    ];
    const sortColumns: Array<ResourceTableColumn<SortRow>> = [
      {
        id: "score",
        header: "分数",
        cell: item => item.score,
        sortValue: item => item.score
      }
    ];
    const baseQuery = {
      search: "",
      filters: [],
      page: 1,
      pageSize: 10
    };

    expect(
      applyResourceTableQuery({
        items: rows,
        columns: sortColumns,
        filters: [],
        query: { ...baseQuery, sorting: { columnId: "score", direction: "asc" } }
      }).map(item => item.id)
    ).toEqual(["gamma", "beta", "alpha"]);
    expect(
      applyResourceTableQuery({
        items: rows,
        columns: sortColumns,
        filters: [],
        query: { ...baseQuery, sorting: { columnId: "score", direction: "desc" } }
      }).map(item => item.id)
    ).toEqual(["beta", "gamma", "alpha"]);
  });

  it("searches and sorts through SlTable's native controls", async () => {
    const user = userEvent.setup();
    const { container } = render(<TableFixture />);
    await user.click(within(container).getByRole("button", { name: "搜索" }));
    await user.type(await screen.findByRole("searchbox", { name: "搜索" }), "gamma");
    await user.click(within(container).getByRole("button", { name: "搜索" }));

    await waitFor(() => expect(rowText(container)).toEqual(["Gamma"]));
    await user.click(within(container).getByRole("button", { name: "分数" }));
    await waitFor(() =>
      expect(screen.getByRole("columnheader", { name: "分数" }).getAttribute("aria-sort")).toMatch(
        /^(ascending|descending)$/
      )
    );
  });

  it("clamps the active page when the filtered row count shrinks", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<TableFixture pageSize={1} />);
    const table = container.querySelector<HTMLElement>('[data-slot="table"]')!;
    await user.click(screen.getByRole("button", { name: "下一页" }));
    await user.click(screen.getByRole("button", { name: "下一页" }));
    await user.click(screen.getByRole("button", { name: "下一页" }));
    await waitFor(() => expect(table).toHaveAttribute("data-page", "4"));

    rerender(<TableFixture data={items.slice(0, 3)} pageSize={1} />);
    await waitFor(() => expect(table).toHaveAttribute("data-page", "3"));
    expect(rowText(container)).toEqual(["Gamma"]);
  });

  it("preserves selected row identities through native filtering", async () => {
    const user = userEvent.setup();
    const { container } = render(<TableFixture />);
    const alpha = await screen.findByRole("checkbox", { name: "选择 Alpha" });
    await user.click(alpha);
    await waitFor(() => expect(container.querySelector('[data-selected-count="1"]')).not.toBeNull());

    await user.click(within(container).getByRole("button", { name: "搜索" }));
    await user.type(await screen.findByRole("searchbox", { name: "搜索" }), "beta");
    await user.click(within(container).getByRole("button", { name: "搜索" }));

    await waitFor(() => expect(rowText(container)).toEqual(["Beta"]));
    expect(container.querySelector('[data-selected-count="1"]')).not.toBeNull();
  });

  it("preserves row-control accessibility when selection is disabled", async () => {
    function RowControlFixture() {
      return (
        <ResourceTable
          items={[{ id: "mapping", name: "label", status: "saved", score: 1 }]}
          columns={[{
            id: "name",
            header: "任务输出字段",
            primary: true,
            cell: () => <input type="checkbox" aria-label="字段缺失时省略" />
          }]}
          rowKey={item => item.id}
          selectAllLabel="完整输出映射"
          selectRowLabel={item => item.name}
          rowEntrance="none"
        />
      );
    }

    const { container } = render(<RowControlFixture />);
    const checkbox = await screen.findByRole("checkbox", { name: "字段缺失时省略" });
    expect(checkbox).not.toBeChecked();
    expect(checkbox.closest('[data-slot="table-cell"]')).not.toHaveClass(
      "resource-select-column"
    );
    expect(container.querySelector('[data-slot="table-head"] input[type="checkbox"]')).toBeNull();
  });

  it("applies typed conditions through SlTable's native filter popover", async () => {
    const user = userEvent.setup();
    const { container } = render(<TableFixture />);

    await user.click(screen.getByRole("button", { name: "筛选条件" }));
    const dialog = await screen.findByRole("dialog");
    await within(dialog).findByRole("button", { name: "应用筛选" });
    expect(dialog).toHaveTextContent("等于");
    expect(dialog).not.toHaveTextContent("equals");

    await user.click(within(dialog).getByRole("button", { name: /^字段/ }));
    await user.click(await screen.findByRole("option", { name: "状态" }));
    await user.click(await within(dialog).findByRole("button", { name: /^值/ }));
    await user.click(await screen.findByRole("option", { name: "已保存" }));
    await user.click(within(dialog).getByRole("button", { name: "应用筛选" }));

    await waitFor(() => expect(rowText(container)).toEqual(["Alpha", "Gamma", "Delta"]));
    expect(container.querySelector('[data-page-count="1"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "筛选条件, 1 个有效筛选条件" })).toBeVisible();
  });

  it("keeps draft rows and their mounted editors through filtering", async () => {
    const user = userEvent.setup();
    function EditableFixture() {
      return (
        <EditableFieldList
          label="测试字段"
          rows={[
            {
              id: "draft",
              name: "Draft",
              value: <input aria-label="Draft editor" defaultValue="kept" />,
              draft: true
            },
            {
              id: "saved",
              name: "Saved",
              value: <span>Stored</span>
            }
          ]}
        />
      );
    }

    const { container } = render(<EditableFixture />);
    const draftEditor = screen.getByLabelText("Draft editor");
    await user.clear(draftEditor);
    await user.type(draftEditor, "kept");
    await user.click(within(container).getByRole("button", { name: "搜索" }));
    await user.type(await screen.findByRole("searchbox", { name: "搜索" }), "no-match");
    await user.click(within(container).getByRole("button", { name: "搜索" }));

    expect(screen.getByText("Saved")).toBeVisible();
    expect(screen.getByText("Draft")).toBeVisible();
    expect(screen.getByLabelText("Draft editor")).toBe(draftEditor);
    expect(draftEditor).toHaveValue("kept");
    expect(within(container).queryByText("没有匹配的字段")).not.toBeInTheDocument();
  });

  it("marks rows added from the table action as drafts before filtering", async () => {
    const user = userEvent.setup();
    function AddedRowFixture() {
      const [rows, setRows] = useState([
        { id: "saved", name: "Saved", value: <span>Stored</span> }
      ]);
      return (
        <EditableFieldList
          label="测试字段"
          rows={rows}
          onAdd={() => setRows(current => [
            ...current,
            {
              id: "new",
              name: "New field",
              value: <input aria-label="New field editor" defaultValue="kept" />
            }
          ])}
        />
      );
    }

    const { container } = render(<AddedRowFixture />);
    await user.click(within(container).getByRole("button", { name: "添加字段" }));

    await waitFor(() => expect(container.querySelectorAll(".field-list-draft")).toHaveLength(1));
    const addedEditor = screen.getByLabelText("New field editor");
    await user.type(addedEditor, "!");
    await user.click(within(container).getByRole("button", { name: "搜索" }));
    await user.type(await screen.findByRole("searchbox", { name: "搜索" }), "no-match");
    await user.click(within(container).getByRole("button", { name: "搜索" }));

    expect(screen.getByText("Saved")).toBeVisible();
    expect(screen.getByText("New field")).toBeVisible();
    expect(screen.getByLabelText("New field editor")).toHaveValue("kept!");
    expect(within(container).queryByText("没有匹配的字段")).not.toBeInTheDocument();
  });
});

function rowText(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>('[data-slot="table-body"] [data-slot="table-row"]')
  ).map(row => row.querySelector('[data-column-id="name"]')?.textContent?.trim() ?? "");
}

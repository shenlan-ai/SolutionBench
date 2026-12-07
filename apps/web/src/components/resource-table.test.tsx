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

function TableFixture({ data = items, pageSize = 10, title = "测试表格", selectAllLabel = "测试表格" }: { data?: TestRow[]; pageSize?: number; title?: string | null; selectAllLabel?: string }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  return (
    <ResourceTable
      items={data}
      columns={columns}
      rowKey={item => item.id}
      selectedKeys={selected}
      onSelectedKeysChange={setSelected}
      title={title}
      selectAllLabel={selectAllLabel}
      selectRowLabel={item => `选择 ${item.name}`}
      searchText={item => [item.name, item.status]}
      filters={filters}
      pageSize={pageSize}
      rowEntrance="none"
    />
  );
}

async function selectNativeFilterOption(
  user: ReturnType<typeof userEvent.setup>,
  dialog: HTMLElement,
  slot: "filter-field" | "filter-value",
  option: string
) {
  await waitFor(() => {
    expect(dialog.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
  });
  const control = dialog.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
  expect(control).not.toBeNull();
  await user.click(within(control!).getByRole("button"));
  await user.click(await screen.findByRole("option", { name: new RegExp(`^${option}$`) }));
  if (slot === "filter-value") {
    await waitFor(() =>
      expect(dialog.querySelector('[data-slot="filter-condition-row"]')).toHaveAttribute(
        "data-state",
        "complete"
      )
    );
  }
}

describe("ResourceTable native query adapter", () => {
  it("renders the explicit table title without exposing the selection label", async () => {
    const { container } = render(<TableFixture title="数据集目录" selectAllLabel="选择全部数据集" />);

    await waitFor(() => expect(container.querySelector('[data-slot="table"]')).not.toBeNull());
    expect(container.querySelector('[data-slot="table-caption"]')).toHaveTextContent("数据集目录");
    expect(container.querySelector('[data-slot="table-caption"]')).not.toHaveTextContent("选择全部数据集");
    expect(await screen.findByRole("checkbox", { name: "选择全部数据集" })).toBeInTheDocument();
    expect(container.querySelector(".resource-data-table")).not.toHaveClass("resource-table-title-omitted");
  });

  it("can suppress only the visible title while preserving the accessible caption", async () => {
    const { container } = render(<TableFixture title={null} selectAllLabel="评审项" />);

    await waitFor(() => expect(container.querySelector('[data-slot="table"]')).not.toBeNull());
    expect(container.querySelector(".resource-data-table")).toHaveClass("resource-table-title-omitted");
    expect(container.querySelector('[data-slot="table-native-caption"]')).toHaveTextContent("评审项");
  });

  it("centers every data header and body cell", async () => {
    const { container } = render(<TableFixture />);

    await waitFor(() => expect(container.querySelector('[data-slot="table"]')).not.toBeNull());
    const headers = Array.from(
      container.querySelectorAll<HTMLElement>(".resource-data-table thead th[data-column-id]")
    );
    const cells = Array.from(
      container.querySelectorAll<HTMLElement>(".resource-data-table tbody td[data-column-id]")
    );

    expect(headers).toHaveLength(3);
    expect(headers.map(header => header.dataset.align)).toEqual(["center", "center", "center"]);
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.every(cell => cell.dataset.align === "center")).toBe(true);
  });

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

  it("keeps legacy header help data out of table headers", async () => {
    const legacyColumns = [
      {
        id: "name",
        header: "名称",
        headerHelp: "不应显示在表头",
        primary: true,
        help: () => ({ label: "名称", text: "行内说明仍保留" }),
        cell: (item: TestRow) => item.name
      }
    ] as unknown as Array<ResourceTableColumn<TestRow>>;

    const { container } = render(
      <ResourceTable
        items={[items[0]]}
        columns={legacyColumns}
        rowKey={item => item.id}
        onOpen={() => undefined}
        title="测试表格"
        selectAllLabel="测试表格"
        selectRowLabel={item => `选择 ${item.name}`}
        rowEntrance="none"
      />
    );

    const header = container.querySelector('[data-slot="table-head"]');
    expect(header).not.toBeNull();
    expect(header!.querySelector(".help-tooltip-trigger")).toBeNull();
    expect(header).not.toHaveTextContent("不应显示在表头");
    expect(within(header as HTMLElement).getByRole("button", { name: "名称" })).toBeVisible();
    await waitFor(() =>
      expect(container.querySelector('[data-slot="table-body"] .help-tooltip-trigger')).not.toBeNull()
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
          title="完整输出映射"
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
    await selectNativeFilterOption(user, dialog, "filter-field", "状态");
    await selectNativeFilterOption(user, dialog, "filter-value", "已保存");
    expect(dialog).toHaveTextContent("等于");
    expect(dialog).not.toHaveTextContent("equals");
    await user.click(within(dialog).getByRole("button", { name: /^应用筛选$/ }));

    await waitFor(() => expect(rowText(container)).toEqual(["Alpha", "Gamma", "Delta"]));
    expect(container.querySelector('[data-page-count="1"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "筛选条件, 1 个有效筛选条件" })).toBeVisible();
  });

});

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
    await user.click(within(dialog).getByRole("button", { name: /^值/ }));
    await user.click(await screen.findByRole("option", { name: "已保存" }));
    await user.click(within(dialog).getByRole("button", { name: "应用筛选" }));

    await waitFor(() => expect(rowText(container)).toEqual(["Alpha", "Gamma", "Delta"]));
    expect(container.querySelector('[data-page-count="1"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "筛选条件, 1 个有效筛选条件" })).toBeVisible();
  });

});

  it("labels each flexible form field without table headers or table controls", () => {
    const { container } = render(
      <EditableFieldList
        label="测试字段"
        nameLabel="字段"
        valueLabel="值"
        flagLabel="选项"
        detailsLabel="详情"
        editLabel="编辑"
        actionLabel="操作"
        editColumn
        rows={[{
          id: "row",
          name: <span>Alpha</span>,
          value: <span>Stored</span>,
          flag: <input type="checkbox" aria-label="选项" />,
          details: <span>Nested value</span>,
          edit: <button type="button">Edit</button>,
          onRemove: () => undefined
        }]}
        onReorder={() => undefined}
      />
    );

    expect(container.querySelectorAll("table, thead, tbody, th, td, [data-slot='table'], [data-slot='table-head']")).toHaveLength(0);
    const bubble = container.querySelector<HTMLElement>(".field-list-bubble")!;
    expect(within(bubble).getByText("值")).toBeVisible();
    expect(within(bubble).getByText("选项")).toBeVisible();
    expect(within(bubble).getByText("详情")).toBeVisible();
    expect(within(bubble).getByText("编辑")).toBeVisible();
    expect(within(bubble).getByRole("button", { name: "删除字段" })).toBeVisible();
    expect(within(bubble).getByRole("button", { name: "Edit" })).toBeVisible();
    expect(container.querySelector('[data-slot="search-field-trigger"]')).toBeNull();
    expect(container.querySelector('[data-slot="table-filter-trigger"]')).toBeNull();
  });

  it("omits the action area when the flexible field list has no row actions", () => {
    const { container } = render(
      <EditableFieldList
        label="变量映射"
        nameLabel="公式变量"
        valueLabel="真实变量"
        actionColumn={false}
        rows={[{
          id: "prediction",
          name: <span>prediction</span>,
          value: <span>output.prediction</span>
        }]}
      />
    );

    const bubble = container.querySelector<HTMLElement>(".field-list-bubble")!;
    expect(within(bubble).getByText("真实变量")).toBeVisible();
    expect(bubble.querySelector(".field-list-actions")).toBeNull();
    expect(container.querySelector('[aria-label="内置字段不可删除"]')).toBeNull();
    expect(container.querySelector("table")).toBeNull();
  });
});

function rowText(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>('[data-slot="table-body"] [data-slot="table-row"]')
  ).map(row => row.querySelector('[data-column-id="name"]')?.textContent?.trim() ?? "");
}



import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { validateEditorFields } from "../configurationEditing";
import { EditableFieldList } from "./editable-field-list";

function OrderedFixture() {
  const [rows, setRows] = useState([
    { id: "alpha", name: "Alpha", value: <span>First</span>, details: <span>Details</span> },
    { id: "beta", name: "Beta", value: <span>Second</span>, details: <span>Details</span> },
    { id: "gamma", name: "Gamma", value: <span>Third</span>, details: <span>Details</span> }
  ]);
  return (
    <EditableFieldList
      label="测试字段"
      rows={rows}
      onReorder={(from, to) => {
        setRows((current) => {
          const next = [...current];
          const [item] = next.splice(from, 1);
          next.splice(to, 0, item);
          return next;
        });
      }}
    />
  );
}

describe("EditableFieldList", () => {
  it("renders bubbles and ordinary fields without tables", () => {
    const { container } = render(
      <EditableFieldList
        label="对象字段"
        rows={[
          {
            id: "settings",
            name: "settings",
            value: "Object",
            details: <input aria-label="字段说明" defaultValue="可折叠内容" />
          }
        ]}
      />
    );

    expect(screen.getByRole("group", { name: "对象字段" })).toBeVisible();
    expect(container.querySelectorAll("[data-editable-field-bubble]")).toHaveLength(1);
    expect(container.querySelector("table")).toBeNull();
    expect(container.querySelector("table table")).toBeNull();
    expect(screen.getByRole("button", { name: "展开 settings" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("keeps mounted values when a bubble is collapsed and reopened", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <EditableFieldList
        label="指标配置"
        rows={[
          {
            id: "accuracy",
            name: "accuracy",
            value: "精确匹配",
            details: <input aria-label="指标权重" defaultValue="0.4" />
          }
        ]}
      />
    );

    const expand = screen.getByRole("button", { name: "展开 accuracy" });
    const details = container.querySelector<HTMLElement>("[data-field-list-detail]")!;
    expect(details).not.toBeVisible();
    await user.click(expand);
    expect(expand).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("指标权重")).toBeVisible();
    await user.clear(screen.getByLabelText("指标权重"));
    await user.type(screen.getByLabelText("指标权重"), "0.75");
    await user.click(expand);
    expect(details).not.toBeVisible();
    await user.click(expand);
    expect(screen.getByLabelText("指标权重")).toHaveValue("0.75");
  });

  it("expands and focuses a newly added draft without discarding its value", async () => {
    const user = userEvent.setup();
    function AddFixture() {
      const [rows, setRows] = useState([
        { id: "saved", name: "Saved", value: <span>Stored</span> }
      ]);
      return (
        <EditableFieldList
          label="测试字段"
          rows={rows}
          onAdd={() =>
            setRows((current) => [
              ...current,
              {
                id: "draft",
                name: "Draft",
                value: <input aria-label="Draft editor" defaultValue="kept" />,
                details: <input aria-label="Draft detail" defaultValue="detail" />
              }
            ])
          }
        />
      );
    }

    const { container } = render(<AddFixture />);
    await user.click(screen.getByRole("button", { name: "添加字段" }));

    await waitFor(() => expect(container.querySelectorAll(".field-list-draft")).toHaveLength(1));
    expect(screen.getByRole("button", { name: "收起 Draft" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    await waitFor(() => expect(screen.getByLabelText("Draft editor")).toHaveFocus());
    await user.type(screen.getByLabelText("Draft editor"), "!");
    expect(screen.getByLabelText("Draft editor")).toHaveValue("kept!");
    expect(screen.getByLabelText("Draft detail")).toBeVisible();
  });

  it("reveals a collapsed bubble and focuses its invalid field", () => {
    const { container } = render(
      <EditableFieldList
        label="评测指标"
        rows={[
          {
            id: "accuracy",
            name: "accuracy",
            value: "精确匹配",
            details: <input aria-label="阈值" required defaultValue="" />
          }
        ]}
      />
    );
    const input = screen.getByLabelText("阈值");
    expect(input).not.toBeVisible();

    act(() => expect(() => validateEditorFields(container)).toThrow());

    expect(screen.getByRole("button", { name: "收起 accuracy" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(input).toBeVisible();
    expect(input).toHaveFocus();
  });

  it("supports keyboard expansion and reordering", async () => {
    const user = userEvent.setup();
    render(<OrderedFixture />);
    const firstExpand = screen.getByRole("button", { name: "展开 Alpha" });
    firstExpand.focus();
    await user.keyboard("{Enter}");
    expect(firstExpand).toHaveAttribute("aria-expanded", "true");

    const handle = screen.getAllByRole("button", { name: "拖动调整顺序" })[0];
    fireEvent.keyDown(handle, { key: " " });
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    fireEvent.keyDown(handle, { key: "Enter" });

    await waitFor(() => {
      const names = Array.from(
        document.querySelectorAll(".field-list-name")
      ).map((node) => node.textContent?.trim());
      expect(names).toEqual(["Beta", "Alpha", "Gamma"]);
    });
  });

  it("removes only the requested bubble and keeps the list keyboard reachable", async () => {
    const user = userEvent.setup();
    const remove = vi.fn();
    const { rerender } = render(
      <EditableFieldList
        label="测试字段"
        rows={[
          { id: "alpha", name: "Alpha", value: "One", onRemove: remove },
          { id: "beta", name: "Beta", value: "Two" }
        ]}
      />
    );

    await user.click(screen.getByRole("button", { name: "删除字段" }));
    expect(remove).toHaveBeenCalledTimes(1);
    rerender(
      <EditableFieldList
        label="测试字段"
        rows={[{ id: "beta", name: "Beta", value: "Two" }]}
      />
    );
    const group = screen.getByRole("group", { name: "测试字段" });
    expect(within(group).getByText("Beta")).toBeVisible();
    expect(within(group).queryByText("Alpha")).not.toBeInTheDocument();
  });
});

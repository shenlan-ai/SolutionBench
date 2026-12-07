import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { ConfigurationEditor, StructuredValueEditor } from "./components/configuration-editor";
import { TaskSchemaForm } from "./components/task-schema-form";
import { SolutionOutputMapping } from "./components/solution-output-mapping";
import { translate } from "./i18n";
import { taskContractDefinition } from "./resourceConfiguration";

function queryTables(container: HTMLElement) {
  return container.querySelectorAll(
    'table, thead, tbody, th, td, [role="table"], [role="grid"], [data-slot="table"], [data-slot="table-head"], [data-slot="table-search"], [data-slot="search-field-trigger"], [data-slot="table-filter-trigger"]'
  );
}

describe("StructuredValueEditor field bubbles", () => {
  it("renders compact object parameters as independently collapsible bubbles without a table", () => {
    const onChange = vi.fn();
    const { container } = render(
      <StructuredValueEditor
        value={{ type: "json_object" }}
        onChange={onChange}
        path="response_format"
      />
    );

    const group = container.querySelector<HTMLElement>('[data-configuration-object-fields="bubble"]')!;
    expect(group).toHaveAttribute("data-configuration-object-fields", "bubble");
    expect(queryTables(container)).toHaveLength(0);

    const bubbles = group.querySelectorAll<HTMLElement>(
      ":scope > .editable-field-list > .field-list-bubbles > .field-list-bubble"
    );
    expect(bubbles).toHaveLength(1);
    const bubble = bubbles[0];
    expect(bubble.querySelector(".content-disclosure")).toHaveAttribute("data-state", "open");

    const value = within(bubble).getByRole("textbox", { name: "response_format.type" });
    expect(value).toHaveValue("json_object");

    const remove = within(bubble).getByRole("button", { name: "移除 response_format.type" });
    expect(remove).toHaveAttribute("title", "移除 response_format.type");
    expect(remove).toHaveAttribute("data-icon-only", "true");
    expect(remove).not.toHaveClass("ghost-button");
    expect(remove.querySelector('[data-slot="button-label"]')).toBeNull();
    expect(remove.querySelector('[data-slot="button-icon-start"] svg')).not.toBeNull();

    const add = within(group).getByRole("button", { name: "添加字段" });
    expect(add.querySelector('[data-slot="button-icon-start"] svg')).not.toBeNull();
    expect(add).toHaveAccessibleName("添加字段");

    fireEvent.change(value, { target: { value: "text" } });
    expect(onChange).toHaveBeenCalledWith({ type: "text" });

    fireEvent.click(within(bubble).getByRole("button", { name: "收起 response_format.type" }));
    expect(bubble.querySelector(".content-disclosure")).toHaveAttribute("data-state", "closed");
    expect(value).not.toBeVisible();
    expect(within(bubble).getByRole("textbox", { name: "response_format.type", hidden: true })).toBe(value);

    fireEvent.click(within(bubble).getByRole("button", { name: "展开 response_format.type" }));
    expect(bubble.querySelector(".content-disclosure")).toHaveAttribute("data-state", "open");
    expect(value).toBeVisible();
  });

  it("renders nested objects and arrays as recursive form bubbles without a table", () => {
    const { container } = render(
      <StructuredValueEditor
        value={{ labels: ["alpha"], settings: { enabled: true } }}
        onChange={() => undefined}
        path="response_format"
      />
    );

    const root = container.querySelector<HTMLElement>('[data-configuration-object-fields="bubble"]')!;
    expect(queryTables(container)).toHaveLength(0);
    expect(
      root.querySelectorAll(
        ":scope > .editable-field-list > .field-list-bubbles > .field-list-bubble"
      )
    ).toHaveLength(2);
    expect(container.querySelectorAll('[data-configuration-object-fields="bubble"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-configuration-array-fields="bubble"]')).toHaveLength(1);
    expect(container.querySelector('[data-configuration-depth="1"]')).not.toBeNull();
    expect(screen.getAllByRole("button", { name: "添加字段" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "添加条目" })).toBeVisible();
  });

  it("lets ConfigurationEditor own the only visible configuration title", () => {
    const { container } = render(
      <ConfigurationEditor label="Payload" value={'{"mode":"strict"}'} onChange={() => undefined} />
    );

    expect(container.querySelectorAll(".configuration-mode-label")).toHaveLength(1);
    expect(container.querySelector(".configuration-mode-label")).toHaveTextContent("Payload");
    expect(container.querySelector(".field-list-title")).toBeNull();
    expect(queryTables(container)).toHaveLength(0);
    expect(container.querySelector('[data-configuration-object-fields="bubble"]')).not.toBeNull();
  });

  it("uses the edit-mode title when an enclosing editor heading owns the configuration name", () => {
    const { container } = render(
      <ConfigurationEditor label="Payload" hideHeading value={'{"mode":"strict"}'} onChange={() => undefined} />
    );

    expect(container.querySelectorAll(".configuration-mode-label")).toHaveLength(1);
    expect(container.querySelector(".configuration-mode-label")).toHaveTextContent("编辑方式");
    expect(queryTables(container)).toHaveLength(0);
  });
});

describe("Solution output mapping field bubbles", () => {
  it("renders each mapping as a regular form bubble without table headers or table controls", () => {
    const { container } = render(
      <SolutionOutputMapping
        value={{ label: "$.response.label" }}
        onChange={() => undefined}
        schema={{ properties: { label: { type: "string", title: "Label" } } }}
      />
    );

    expect(container.querySelector(".field-list-title")).toHaveTextContent("完整输出映射");
    expect(queryTables(container)).toHaveLength(0);
    expect(container.querySelector("thead, tbody, th, td")).toBeNull();

    const bubbles = container.querySelectorAll<HTMLElement>(".field-list-bubble");
    expect(bubbles).toHaveLength(1);
    const bubble = bubbles[0];
    expect(within(bubble).getByText("响应路径或表达式")).toBeVisible();
    expect(within(bubble).getByText("字段缺失时省略")).toBeVisible();
    expect(within(bubble).getByRole("textbox", { name: "服务响应路径或映射表达式" })).toHaveValue(
      "$.response.label"
    );
    expect(within(bubble).getByRole("checkbox", { name: "字段缺失时省略" })).not.toBeChecked();
  });
});



describe("Task data contract form", () => {
  const contractKeys = ["input_schema", "output_schema", "reference_schema", "asset_schema"];

  it("renders four full-width contract bubbles with the expected open state and no tables", () => {
    const { container } = render(
      <StructuredValueEditor
        value={{ input_schema: {}, output_schema: {}, reference_schema: {}, asset_schema: {} }}
        onChange={() => undefined}
        definition={taskContractDefinition}
        path="完整任务数据契约"
      />
    );

    const editor = container.querySelector<HTMLElement>("[data-task-contract-editor]")!;
    expect(editor).toHaveAttribute("data-configuration-item-count", "4");

    const bubbles = Array.from(
      editor.querySelectorAll<HTMLElement>(":scope > .task-contract-bubble")
    );
    expect(bubbles).toHaveLength(4);
    expect(bubbles.map(bubble => bubble.getAttribute("data-task-contract-key"))).toEqual(
      contractKeys
    );
    expect(bubbles.map(bubble => bubble.getAttribute("data-state"))).toEqual([
      "open",
      "open",
      "closed",
      "closed"
    ]);
    expect(queryTables(container)).toHaveLength(0);
  });

  it("shows an ordinary empty contract form without the generic schema editor", () => {
    const { container } = render(
      <StructuredValueEditor
        value={{ input_schema: {}, output_schema: {}, reference_schema: {}, asset_schema: {} }}
        onChange={() => undefined}
        definition={taskContractDefinition}
        path="完整任务数据契约"
      />
    );

    const inputBubble = container.querySelector<HTMLElement>(
      '[data-task-contract-key="input_schema"]'
    )!;
    expect(inputBubble.querySelector("[data-task-schema-form]")).not.toBeNull();
    expect(inputBubble.querySelector(".schema-editor")).toBeNull();
    expect(inputBubble.querySelector("[data-schema-settings]")).toBeNull();
    expect(within(inputBubble).getAllByText("尚未配置此契约。")).toHaveLength(1);
    expect(
      within(inputBubble).getByRole("button", { name: "添加第一个字段" })
    ).toBeVisible();
    expect(queryTables(container)).toHaveLength(0);
  });

  it("preserves the other three contracts when adding a field to the input contract", () => {
    const onChange = vi.fn();
    const { container } = render(
      <StructuredValueEditor
        value={{
          input_schema: {},
          output_schema: { type: "object" },
          reference_schema: { type: "string" },
          asset_schema: { type: "array" }
        }}
        onChange={onChange}
        definition={taskContractDefinition}
        path="完整任务数据契约"
      />
    );

    const inputBubble = container.querySelector<HTMLElement>(
      '[data-task-contract-key="input_schema"]'
    )!;
    fireEvent.click(within(inputBubble).getByRole("button", { name: "添加第一个字段" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const next = onChange.mock.calls[0][0] as Record<string, unknown>;
    expect(next.output_schema).toEqual({ type: "object" });
    expect(next.reference_schema).toEqual({ type: "string" });
    expect(next.asset_schema).toEqual({ type: "array" });
    expect(next.input_schema).toMatchObject({ properties: { field: { type: "string" } } });
  });

  it("omits child counts from scalar fields and localizes counts for complex fields", () => {
    const { container } = render(
      <StructuredValueEditor
        value={{
          input_schema: {
            type: "object",
            properties: {
              text: { type: "string" },
              metadata: {
                type: "object",
                properties: {
                  source: { type: "string" },
                  score: { type: "number" }
                }
              }
            },
            required: ["text"]
          },
          output_schema: {},
          reference_schema: {},
          asset_schema: {}
        }}
        onChange={() => undefined}
        definition={taskContractDefinition}
        path="完整任务数据契约"
      />
    );

    const inputBubble = container.querySelector<HTMLElement>(
      '[data-task-contract-key="input_schema"]'
    )!;
    const fields = inputBubble.querySelectorAll<HTMLElement>(
      '[data-field-list-label$=".input_schema.properties"] > .field-list-bubbles > .field-list-bubble'
    );
    expect(fields).toHaveLength(2);

    const scalar = Array.from(fields).find(
      field => field.getAttribute("data-field-list-name-text") === "完整任务数据契约.input_schema.properties.text"
    )!;
    const complex = Array.from(fields).find(
      field => field.getAttribute("data-field-list-name-text") === "完整任务数据契约.input_schema.properties.metadata"
    )!;
    expect(scalar.querySelector(".schema-child-count")).toBeNull();
    expect(complex.querySelector(".schema-child-count")).toHaveTextContent("2 个字段");
    expect(translate("en", "{count} 个字段", { count: 2 })).toBe("2 fields");
    expect(queryTables(container)).toHaveLength(0);
  });

  it("lets the contract title row toggle independently from the field bubbles", () => {
    const { container } = render(
      <StructuredValueEditor
        value={{ input_schema: {}, output_schema: {}, reference_schema: {}, asset_schema: {} }}
        onChange={() => undefined}
        definition={taskContractDefinition}
        path="完整任务数据契约"
      />
    );

    const inputBubble = container.querySelector<HTMLElement>(
      '[data-task-contract-key="input_schema"]'
    )!;
    fireEvent.click(within(inputBubble).getByRole("button", { name: "收起 输入契约" }));
    expect(inputBubble).toHaveAttribute("data-state", "closed");
    expect(container.querySelector('[data-task-contract-key="output_schema"]')).toHaveAttribute(
      "data-state",
      "open"
    );
  });
  it("opens and edits a newly added field bubble inside the input contract", () => {
    function Harness() {
      const [value, setValue] = useState<Record<string, unknown>>({
        input_schema: {},
        output_schema: {},
        reference_schema: {},
        asset_schema: {}
      });
      return (
        <StructuredValueEditor
          value={value}
          onChange={next => setValue(next as Record<string, unknown>)}
          definition={taskContractDefinition}
          path="完整任务数据契约"
        />
      );
    }

    const { container } = render(<Harness />);
    const inputBubble = container.querySelector<HTMLElement>(
      '[data-task-contract-key="input_schema"]'
    )!;
    fireEvent.click(within(inputBubble).getByRole("button", { name: "添加第一个字段" }));

    const list = inputBubble.querySelector<HTMLElement>(
      '[data-field-list-label="完整任务数据契约.input_schema.properties"]'
    )!;
    const fieldBubbles = list.querySelectorAll<HTMLElement>(
      ":scope > .field-list-bubbles > .field-list-bubble"
    );
    expect(fieldBubbles).toHaveLength(1);
    expect(fieldBubbles[0]).toHaveAttribute("data-task-schema-field-bubble", "true");
    expect(fieldBubbles[0].querySelector(".content-disclosure")).toHaveAttribute(
      "data-state",
      "open"
    );

    const nameInput = within(fieldBubbles[0]).getByRole("textbox", { name: "字段名称" });
    expect(nameInput).toHaveFocus();
    fireEvent.change(nameInput, { target: { value: "image" } });
    fireEvent.keyDown(nameInput, { key: "Enter" });

    expect(
      list.querySelector<HTMLElement>("[data-field-list-name-text]")
    ).toHaveAttribute("data-field-list-name-text", "完整任务数据契约.input_schema.properties.image");
    expect(queryTables(container)).toHaveLength(0);
  });
});
type TaskSchemaRecord = Record<string, unknown>;

function TaskSchemaHarness({ initialValue }: { initialValue: TaskSchemaRecord }) {
  const [value, setValue] = useState(initialValue);
  return <>
    <TaskSchemaForm value={value} onChange={next => setValue(next)} path="契约字段" />
    <output data-testid="task-schema-value">{JSON.stringify(value)}</output>
  </>;
}

type TaskSchemaValue = Record<string, unknown> & {
  properties: Record<string, unknown>;
  required?: string[];
  enum: unknown[];
};

function currentTaskSchema(container: HTMLElement): TaskSchemaValue {
  return JSON.parse(
    container.querySelector<HTMLOutputElement>('[data-testid="task-schema-value"]')?.textContent ?? '{"properties":{},"enum":[]}'
  );
}

function taskPropertyBubble(container: HTMLElement, label: string) {
  return Array.from(
    container.querySelectorAll<HTMLElement>("[data-task-schema-field-bubble]")
  ).find(bubble => bubble.getAttribute("data-field-list-name-text") === label)!;
}

describe("Task schema scalar form details", () => {
  it("renders title, integer type, unit, description and a single advanced minimum control", () => {
    const { container } = render(
      <TaskSchemaHarness
        initialValue={{
          type: "integer",
          title: "输入 Token",
          "x-unit": "token",
          minimum: 0,
          description: "服务实际返回时记录；缺失时省略。",
          "x-vendor-extension": "preserved"
        }}
      />
    );

    expect(queryTables(container)).toHaveLength(0);
    expect(container.querySelector(".schema-editor")).toBeNull();
    expect(container.querySelector("[data-schema-settings]")).toBeNull();
    expect(within(container).getByRole("textbox", { name: "契约字段的标题" })).toHaveValue("输入 Token");
    expect(within(container).getByRole("textbox", { name: "契约字段的单位" })).toHaveValue("token");
    expect(within(container).getByRole("textbox", { name: "契约字段的说明" })).toHaveValue(
      "服务实际返回时记录；缺失时省略。"
    );

    const advanced = container.querySelector<HTMLElement>("[data-task-schema-advanced]")!;
    fireEvent.click(within(advanced).getByRole("button", { name: /^高级约束$/ }));
    expect(within(advanced).getAllByText("最小值")).toHaveLength(1);
    expect(within(advanced).getByRole("spinbutton", { name: "最小值" })).toHaveValue(0);
    expect(within(advanced).getByText("x-vendor-extension", { exact: true })).toBeVisible();
    expect(within(advanced).getByRole("textbox", { name: "x-vendor-extension" })).toHaveValue("preserved");
  });

  it("renames a property and keeps the required list in sync", () => {
    const { container } = render(
      <TaskSchemaHarness
        initialValue={{
          type: "object",
          properties: {
            text: { type: "string" },
            count: { type: "integer" }
          },
          required: ["text"]
        }}
      />
    );

    const textBubble = taskPropertyBubble(container, "契约字段.properties.text");
    fireEvent.click(
      within(textBubble).getByRole("button", { name: /^编辑: 字段名称$/ })
    );
    const name = within(textBubble).getByRole("textbox", { name: "字段名称" });
    fireEvent.change(name, { target: { value: "prompt" } });
    fireEvent.keyDown(name, { key: "Enter" });

    const value = currentTaskSchema(container);
    expect(Object.keys(value.properties)).toEqual(["prompt", "count"]);
    expect(value.required).toEqual(["prompt"]);
    expect(value.properties.text).toBeUndefined();
    expect(value.properties.prompt).toEqual({ type: "string" });
  });

  it("removes a property from properties and required while preserving the other fields", () => {
    const { container } = render(
      <TaskSchemaHarness
        initialValue={{
          type: "object",
          properties: {
            text: { type: "string" },
            metadata: { type: "object", properties: { source: { type: "string" } } }
          },
          required: ["text"]
        }}
      />
    );

    const textBubble = taskPropertyBubble(container, "契约字段.properties.text");
    fireEvent.click(within(textBubble).getByRole("button", { name: "移除字段 text" }));

    const value = currentTaskSchema(container);
    expect(Object.keys(value.properties)).toEqual(["metadata"]);
    expect(value.required).toBeUndefined();
    expect(value.properties.metadata).toEqual({
      type: "object",
      properties: { source: { type: "string" } }
    });
  });

  it("reorders properties and required names through the keyboard reorder handle", () => {
    const { container } = render(
      <TaskSchemaHarness
        initialValue={{
          type: "object",
          properties: {
            alpha: { type: "string" },
            beta: { type: "integer" }
          },
          required: ["alpha", "beta"]
        }}
      />
    );

    const alphaBubble = taskPropertyBubble(container, "契约字段.properties.alpha");
    const handle = within(alphaBubble).getByRole("button", { name: "拖动调整alpha" });
    fireEvent.keyDown(handle, { key: " " });
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    fireEvent.keyDown(handle, { key: " " });

    const value = currentTaskSchema(container);
    expect(Object.keys(value.properties)).toEqual(["beta", "alpha"]);
    expect(value.required).toEqual(["beta", "alpha"]);
  });

  it("keeps nested object and array structures inside recursive bubbles", () => {
    const { container } = render(
      <TaskSchemaHarness
        initialValue={{
          type: "object",
          properties: {
            metadata: {
              type: "object",
              properties: { source: { type: "string" } }
            },
            assets: {
              type: "array",
              items: {
                type: "object",
                properties: { url: { type: "string" } }
              }
            }
          }
        }}
      />
    );

    const metadataBubble = taskPropertyBubble(container, "契约字段.properties.metadata");
    const assetsBubble = taskPropertyBubble(container, "契约字段.properties.assets");
    expect(metadataBubble.querySelectorAll("[data-task-schema-field-bubble]")).toHaveLength(1);
    expect(assetsBubble.querySelector('[data-task-schema-nested="items"]')).not.toBeNull();
    expect(assetsBubble.querySelectorAll("[data-task-schema-field-bubble]")).toHaveLength(1);
    expect(queryTables(container)).toHaveLength(0);
    expect(container.querySelectorAll("table table")).toHaveLength(0);
  });
});

describe("Task schema enum form details", () => {
  it("generates number enum values as numbers", () => {
    const { container } = render(<TaskSchemaHarness initialValue={{ type: "number" }} />);

    fireEvent.click(within(container).getByRole("button", { name: "添加枚举值" }));
    fireEvent.click(within(container).getByRole("button", { name: "添加枚举值" }));

    const value = currentTaskSchema(container);
    expect(value.enum).toEqual([0, 1]);
    expect(value.enum.every((item: unknown) => typeof item === "number")).toBe(true);
  });

  it("rejects a decimal enum value for an integer field", () => {
    const { container } = render(
      <TaskSchemaHarness initialValue={{ type: "integer", enum: [0] }} />
    );

    const firstValue = within(container).getByRole("spinbutton", { name: "枚举值 1" });
    fireEvent.change(firstValue, { target: { value: "1.5" } });
    fireEvent.keyDown(firstValue, { key: "Enter" });

    expect(within(container).getByText("请输入有效整数。")).toBeVisible();
    expect(currentTaskSchema(container).enum).toEqual([0]);
  });

  it("generates both boolean enum values and then prevents duplicates", () => {
    const { container } = render(
      <TaskSchemaHarness initialValue={{ type: "boolean", enum: [true] }} />
    );

    fireEvent.click(within(container).getByRole("button", { name: "添加枚举值" }));

    expect(currentTaskSchema(container).enum).toEqual([true, false]);
    expect(within(container).getByRole("button", { name: "添加枚举值" })).toBeDisabled();
  });
});

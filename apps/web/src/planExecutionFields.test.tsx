import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PlanExecutionFields } from "./components/plan-execution-fields";

describe("fixed plan execution fields", () => {
  it("shows missing system fields without materializing defaults or structural controls", () => {
    const onChange = vi.fn();
    const { container } = render(<PlanExecutionFields value={{ execution_policy: {} }} onChange={onChange} />);
    expect(screen.getByRole("textbox", { name: "预热次数" })).toHaveValue("0");
    expect(screen.getByRole("checkbox", { name: "冷启动" })).not.toBeChecked();
    expect(container.querySelectorAll("input")).toHaveLength(10);
    expect(screen.getAllByRole("button", { name: /增加|increase/i })).toHaveLength(8);
    expect(container.querySelectorAll("[role=combobox], [data-reorder-root]")).toHaveLength(0);
    expect(container.querySelector("output")).toHaveTextContent("production-realism/v1");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("changes only the edited policy value and preserves unknown data and false", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const original = { repetitions: 2, random_seed: 0, execution_policy: { concurrency: 2, cold_start: false, extension: { enabled: false, count: 0 } }, decision_policy: { version: "legacy" } };
    render(<PlanExecutionFields value={original} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /增加数值.*并发度$/ }));
    expect(onChange).toHaveBeenLastCalledWith({ ...original, execution_policy: { ...original.execution_policy, concurrency: 3 } });
    expect(original.execution_policy.concurrency).toBe(2);
    await user.click(screen.getByRole("button", { name: /增加数值.*随机种子$/ }));
    expect(onChange).toHaveBeenLastCalledWith({ ...original, random_seed: 1 });
  });
});

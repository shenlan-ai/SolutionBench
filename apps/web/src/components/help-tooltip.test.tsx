import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { HelpTooltip } from "./help-tooltip";

describe("HelpTooltip", () => {
  it("closes on Escape without closing its parent dialog and reopens another help item", async () => {
    const user = userEvent.setup();
    const parentKeyDown = vi.fn();
    render(
      <div onKeyDown={parentKeyDown}>
        <HelpTooltip label="参考输出结构">实际参考输出保存在数据集中</HelpTooltip>
        <HelpTooltip label="资源附件结构">此处不上传文件</HelpTooltip>
      </div>
    );

    const reference = screen.getByRole("button", { name: "帮助：参考输出结构" });
    await user.click(reference);
    expect(await screen.findByText("实际参考输出保存在数据集中")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByText("实际参考输出保存在数据集中")).not.toBeInTheDocument();
    });
    expect(parentKeyDown).not.toHaveBeenCalled();

    const attachment = screen.getByRole("button", { name: "帮助：资源附件结构" });
    attachment.focus();
    expect(attachment).toHaveFocus();
    expect(await screen.findByText("此处不上传文件")).toBeInTheDocument();
  });

  it("toggles a pinned tooltip without losing it to pointer-close events", async () => {
    const user = userEvent.setup();
    render(<HelpTooltip label="数据契约">固定打开的说明</HelpTooltip>);

    const trigger = screen.getByRole("button", { name: "帮助：数据契约" });
    await user.click(trigger);
    expect(await screen.findByText("固定打开的说明")).toBeInTheDocument();

    await user.click(trigger);
    await waitFor(() => {
      expect(screen.queryByText("固定打开的说明")).not.toBeInTheDocument();
    });
  });
});
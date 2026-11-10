import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { RefreshCw } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./ui";

function deferred() {
  let resolve!: () => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<void>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function channel(value: number) {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  return (
    0.2126 * channel((value >> 16) & 0xff) +
    0.7152 * channel((value >> 8) & 0xff) +
    0.0722 * channel(value & 0xff)
  );
}

function contrast(foreground: string, background: string) {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

describe("shared Button", () => {
  it("renders a controlled pending state with a spinner and original label", () => {
    const { container } = render(
      <Button pending>
        <RefreshCw data-testid="action-icon" />
        刷新
      </Button>
    );

    const button = screen.getByRole("button", { name: "刷新" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-pending", "true");
    expect(button).toHaveAttribute("data-pending-mode", "text");
    expect(container.querySelector(".button-pending-spinner")).toBeInTheDocument();
    expect(screen.getByTestId("action-icon")).toBeInTheDocument();
    expect(button).toHaveTextContent("刷新");
  });

  it("keeps an icon-only action name while pending", () => {
    const { container } = render(
      <Button pending aria-label="刷新全部数据">
        <RefreshCw />
      </Button>
    );

    const button = screen.getByRole("button", { name: "刷新全部数据" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-pending-mode", "icon");
    expect(button).toBeDisabled();
    expect(container.querySelector(".button-pending-spinner")).toBeInTheDocument();
  });

  it("tracks a returned promise and blocks duplicate activation", async () => {
    const pending = deferred();
    const onClick = vi.fn(() => pending.promise);
    render(<Button onClick={onClick}>保存</Button>);
    const button = screen.getByRole("button", { name: "保存" });

    fireEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    pending.resolve();
    await waitFor(() => expect(button).not.toHaveAttribute("aria-busy"));
    expect(button).toBeEnabled();
  });

  it("restores after an asynchronous rejection", async () => {
    const onClick = vi.fn(() => Promise.reject(new Error("request failed")));
    render(<Button onClick={onClick}>提交</Button>);
    const button = screen.getByRole("button", { name: "提交" });

    fireEvent.click(button);
    await waitFor(() => expect(button).not.toHaveAttribute("aria-busy"));
    expect(button).toBeEnabled();
  });

  it("does not update a button that unmounts before its action settles", async () => {
    const pending = deferred();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const view = render(<Button onClick={() => pending.promise}>保存</Button>);

    fireEvent.click(screen.getByRole("button", { name: "保存" }));
    view.unmount();
    pending.resolve();
    await pending.promise;
    await Promise.resolve();

    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe("semantic status contrast", () => {
  it("keeps success, warning and danger text above 4.5:1", () => {
    const theme = readFileSync(resolve(process.cwd(), "src/theme.css"), "utf8");
    const pairs = [
      ["--success", "--success-soft"],
      ["--warning", "--warning-soft"],
      ["--danger", "--danger-soft"]
    ] as const;

    for (const [foregroundToken, backgroundToken] of pairs) {
      const foreground = themeToken(theme, foregroundToken);
      const background = themeToken(theme, backgroundToken);
      expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("circular-first shared controls", () => {
  it("keeps shared actions, fields and selection controls on the approved radius roles", () => {
    const sources = [
      "src/components/ui/button.tsx",
      "src/components/animate-ui/components/buttons/button.tsx",
      "src/components/ui/input.tsx",
      "src/components/ui/select.tsx",
      "src/components/ui/tabs.tsx",
      "src/components/animate-ui/components/animate/tabs.tsx",
      "src/components/ui/toggle-group.tsx",
      "src/components/ui/toggle.tsx"
    ].map((path) => readFileSync(resolve(process.cwd(), path), "utf8"));
    const textarea = readFileSync(
      resolve(process.cwd(), "src/components/ui/textarea.tsx"),
      "utf8"
    );
    const checkbox = readFileSync(resolve(process.cwd(), "src/components/ui/checkbox.tsx"), "utf8");

    expect(sources).toHaveLength(8);
    for (const source of sources) expect(source).toContain("rounded-full");
    expect(sources[0]).toMatch(/"icon(?:-(?:xs|sm|lg))?":\s*"size-\d+ rounded-full/);
    expect(sources[1]).toMatch(/'icon(?:-(?:sm|lg))?':\s*'size-\d+ rounded-full/);
    expect(textarea).toContain("rounded-[14px]");
    expect(checkbox).toContain("rounded-[4px]");

    const theme = readFileSync(resolve(process.cwd(), "src/theme.css"), "utf8");
    expect(theme).toContain('[data-pending-mode="icon"][data-pending="true"]');
    expect(theme).toContain(".button-pending-spinner");
    expect(theme).toContain(".editor-step-actions > button { flex: 0 0 auto;");
  });
});

function themeToken(theme: string, token: string) {
  const match = theme.match(new RegExp(`${token}:\\s*([^;]+);`));
  if (!match) throw new Error(`Missing theme token ${token}`);
  return match[1].trim();
}


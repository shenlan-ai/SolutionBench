import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { existsSync, readFileSync, readdirSync, type Dirent } from "node:fs";
import { resolve } from "node:path";
import { RefreshCw } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { Input, Textarea } from "./components/shenlan-controls";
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
    const root = button.closest('[data-slot="button"]');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(root).toHaveAttribute("data-pending", "true");
    expect(root).toHaveAttribute("data-pending-mode", "text");
    expect(
      container.querySelector('[data-slot="button-loading-indicator"]')
    ).toBeInTheDocument();
    expect(screen.getByTestId("action-icon")).toBeInTheDocument();
    expect(button).toHaveTextContent("刷新");
  });

  it("keeps an icon-only action name while pending", () => {
    const { container } = render(
      <Button pending aria-label="刷新全部数据" iconStart={<RefreshCw />} />
    );

    const button = screen.getByRole("button", { name: "刷新全部数据" });
    const root = button.closest('[data-slot="button"]');
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(root).toHaveAttribute("data-pending-mode", "icon");
    expect(root).not.toHaveClass("quiet-button");
    expect(button).toBeDisabled();
    expect(
      container.querySelector('[data-slot="button-loading-indicator"]')
    ).toBeInTheDocument();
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
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "false"));
    expect(button).toBeEnabled();
  });

  it("restores after an asynchronous rejection", async () => {
    const reportError = vi.fn();
    vi.stubGlobal("reportError", reportError);
    const onClick = vi.fn(() => Promise.reject(new Error("request failed")));
    render(<Button onClick={onClick}>提交</Button>);
    const button = screen.getByRole("button", { name: "提交" });

    fireEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "false"));
    expect(button).toBeEnabled();
    expect(reportError).toHaveBeenCalled();
    vi.unstubAllGlobals();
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

describe("Shenlan field adapters", () => {
  it("preserves editor validation attributes on native input and textarea controls", () => {
    const { container, rerender } = render(
      <>
        <Input
          aria-label="Name"
          data-editor-error="Name must be non-empty text"
          data-required-message="Name is required"
        />
        <Textarea aria-label="JSON" data-editor-error="Invalid JSON" />
      </>
    );

    const input = container.querySelector<HTMLInputElement>(
      'input[data-slot="input-control"]'
    );
    const textarea = container.querySelector<HTMLTextAreaElement>(
      'textarea[data-slot="textarea-control"]'
    );
    expect(input).toHaveAttribute(
      "data-editor-error",
      "Name must be non-empty text"
    );
    expect(input).toHaveAttribute(
      "data-required-message",
      "Name is required"
    );
    expect(textarea).toHaveAttribute("data-editor-error", "Invalid JSON");

    rerender(
      <>
        <Input aria-label="Name" />
        <Textarea aria-label="JSON" />
      </>
    );
    expect(input).not.toHaveAttribute("data-editor-error");
    expect(input).not.toHaveAttribute("data-required-message");
    expect(textarea).not.toHaveAttribute("data-editor-error");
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

describe("Shenlan UI adoption", () => {
  it("uses the local Shenlan package and removes the legacy component systems", () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), "package.json"), "utf8")
    ) as { dependencies?: Record<string, string> };
    const sharedUi = readFileSync(resolve(process.cwd(), "src/ui.tsx"), "utf8");
    const controls = readFileSync(
      resolve(process.cwd(), "src/components/shenlan-controls.tsx"),
      "utf8"
    );
    const table = readFileSync(
      resolve(process.cwd(), "src/components/resource-table.tsx"),
      "utf8"
    );
    const helpTooltip = readFileSync(
      resolve(process.cwd(), "src/components/help-tooltip.tsx"),
      "utf8"
    );
    const appShell = readFileSync(resolve(process.cwd(), "src/AppShell.tsx"), "utf8");
    const styles = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
    const theme = readFileSync(resolve(process.cwd(), "src/theme.css"), "utf8");

    expect(packageJson.dependencies?.["@shenlan/ui"]).toBe(
      "file:../../../shenlan-UI-library/packages/ui"
    );
    for (const dependency of [
      "@base-ui-components/react",
      "@floating-ui/react",
      "@heroui/react",
      "@radix-ui/react-tabs",
      "class-variance-authority",
      "radix-ui",
      "react-aria-components"
    ]) {
      expect(packageJson.dependencies).not.toHaveProperty(dependency);
    }

    expect(sharedUi).toContain('from "@shenlan/ui"');
    expect(controls).toContain("SlInput");
    expect(controls).toContain("SlCheckbox");
    expect(controls).toContain("SlSheet");
    expect(table).toContain("SlTable");
    expect(helpTooltip).toContain('className="help-tooltip-surface"');
    expect(theme).toMatch(
      /\.help-tooltip-surface\s*\{[^}]*background:\s*var\(--surface\)\s*!important;[^}]*color:\s*var\(--ink\)\s*!important;/
    );
    expect(theme).toMatch(
      /\.help-tooltip-content\s*\{[^}]*padding:\s*0;[^}]*background:\s*transparent\s*!important;[^}]*color:\s*inherit\s*!important;/
    );
    expect(appShell).toContain('header="SolutionBench"');
    expect(appShell).not.toContain("SlSidebarHeader");
    expect(appShell).not.toContain("SlSidebarNav");
    expect(appShell).not.toContain("SlSidebarToggle");
    expect(appShell).not.toContain("sidebar-brand-lockup");
    expect(appShell).not.toContain('className="app-sidebar"');
    expect(`${styles}\n${theme}`).not.toContain(".sidebar-brand-lockup");
    expect(`${styles}\n${theme}`).not.toContain(".app-shell-collapsed");
    expect(`${styles}\n${theme}`).not.toMatch(
      /--sl-component-sidebar-width-(?:expanded|collapsed):\s*\d+px/
    );
    expect(filesUnder(resolve(process.cwd(), "src/components/ui"))).toHaveLength(0);
    expect(filesUnder(resolve(process.cwd(), "src/components/animate-ui"))).toHaveLength(0);
  });
});

function filesUnder(path: string): string[] {
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true }).flatMap((entry: Dirent) => {
    const child = resolve(path, entry.name);
    return entry.isDirectory() ? filesUnder(child) : [child];
  });
}

function themeToken(theme: string, token: string) {
  const match = theme.match(new RegExp(`${token}:\\s*([^;]+);`));
  if (!match) throw new Error(`Missing theme token ${token}`);
  return match[1].trim();
}


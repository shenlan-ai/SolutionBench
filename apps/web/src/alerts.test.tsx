import { SlProvider } from "@shenlan/ui";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  AlertProvider,
  DEFAULT_ALERT_DURATION,
  MAX_ALERT_MESSAGES,
  useAlerts
} from "./alerts";

let alerts: ReturnType<typeof useAlerts>;

function AlertProbe() {
  alerts = useAlerts();
  return null;
}

function renderAlerts() {
  render(
    <SlProvider locale="zh-CN">
      <AlertProvider>
        <AlertProbe />
      </AlertProvider>
    </SlProvider>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe("AlertProvider", () => {
  it("uses the five-second liquid-glass default and expires the message", () => {
    vi.useFakeTimers();
    renderAlerts();

    act(() => {
      alerts.notify({ title: "执行成功", tone: "success" });
    });

    const alert = document.querySelector('[data-slot="alert"]');
    expect(alert).toHaveAttribute("data-duration", String(DEFAULT_ALERT_DURATION));
    expect(alert).toHaveAttribute("data-sl-material", "liquid-glass");

    act(() => {
      vi.advanceTimersByTime(DEFAULT_ALERT_DURATION - 1);
    });
    expect(screen.getByRole("status", { name: "执行成功" })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole("status", { name: "执行成功" })).not.toBeInTheDocument();
  });

  it("keeps the newest five messages in front-first order", () => {
    renderAlerts();

    act(() => {
      for (let index = 1; index <= MAX_ALERT_MESSAGES + 1; index += 1) {
        alerts.notify({ title: `消息 ${index}` });
      }
    });

    const titles = Array.from(document.querySelectorAll('[data-slot="alert-title"]')).map(
      (node) => node.textContent
    );
    expect(titles).toEqual(["消息 6", "消息 5", "消息 4", "消息 3", "消息 2"]);
    expect(screen.queryByRole("status", { name: "消息 1" })).not.toBeInTheDocument();
  });

  it("replaces a duplicate key at the front of the queue", () => {
    renderAlerts();

    act(() => {
      alerts.notify({ key: "workspace-connection", title: "旧连接提示" });
      alerts.notify({ title: "其他消息" });
      alerts.notify({ key: "workspace-connection", title: "新连接提示", tone: "danger" });
    });

    const titles = Array.from(document.querySelectorAll('[data-slot="alert-title"]')).map(
      (node) => node.textContent
    );
    expect(titles).toEqual(["新连接提示", "其他消息"]);
    expect(screen.queryByText("旧连接提示")).not.toBeInTheDocument();
  });

  it("supports manual close without removing other messages", () => {
    renderAlerts();

    act(() => {
      alerts.notify({ title: "第一条消息" });
      alerts.notify({ title: "第二条消息" });
    });

    const firstMessage = screen.getByRole("status", { name: "第一条消息" });
    fireEvent.click(within(firstMessage).getByRole("button", { name: "关闭" }));

    expect(screen.queryByRole("status", { name: "第一条消息" })).not.toBeInTheDocument();
    expect(screen.getByRole("status", { name: "第二条消息" })).toBeInTheDocument();
  });

  it("expands a failure stack on hover and exposes assertive semantics", () => {
    renderAlerts();

    act(() => {
      alerts.notify({ title: "连接失败", tone: "danger" });
      alerts.notify({ title: "执行完成", tone: "success" });
    });

    const stack = screen.getByRole("region", { name: "通知" });
    expect(stack).toHaveAttribute("data-expanded", "false");
    expect(screen.getByRole("alert", { name: "连接失败" })).toBeInTheDocument();

    fireEvent.pointerEnter(stack);
    expect(stack).toHaveAttribute("data-expanded", "true");
  });

  it("moves alerts into the active modal so they are not hidden by inert", async () => {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    document.body.append(dialog);
    renderAlerts();

    await act(async () => {
      alerts.notify({ title: "执行失败", tone: "danger" });
      await Promise.resolve();
    });

    expect(within(dialog).getByRole("alert", { name: "执行失败" })).toBeInTheDocument();
  });
});

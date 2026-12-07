import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";

function response(body: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>
  );
}

function installFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL) => {
      const path = String(input);
      if (path.endsWith("/api/v1/tasks")) {
        return response({
          items: [
            {
              id: "ocr",
              name: "OCR",
              version: "1",
              kind: "ocr",
              labels: ["production"],
              input_schema: { properties: { image: {} } },
              output_schema: { properties: { text: {} } },
              reference_schema: { properties: { text: {} } },
              asset_schema: {}
            }
          ]
        });
      }
      if (path.endsWith("/api/v1/solution-templates")) {
        return response({
          items: [
            {
              id: "openai-compatible-chat",
              version: "1",
              name: "OpenAI Compatible Chat",
              description: "OpenAI-compatible chat adapter",
              parameters: [
                {
                  name: "base_url",
                  description: "API base URL",
                  type: "string",
                  required: true,
                  default: "https://api.example.com/v1"
                },
                {
                  name: "temperature",
                  description: "Sampling temperature",
                  type: "number",
                  required: false,
                  advanced: true,
                  default: 0
                }
              ],
              manifest: { provider: "openai-compatible" },
              source: "builtin",
              content_hash: "sha256:solution",
              created_at: "2026-09-26T00:00:00Z"
            }
          ]
        });
      }
      if (path.endsWith("/api/v1/evaluation-templates")) {
        return response({
          items: [
            {
              id: "classification-evaluation",
              version: "1",
              name: "分类评测",
              description: "Compare labels",
              method_kind: "deterministic",
              reference_policy: "required",
              metrics: [
                {
                  name: "accuracy",
                  version: "1",
                  direction: "higher",
                  scope: "aggregate"
                }
              ],
              source: "builtin",
              content_hash: "sha256:evaluation",
              created_at: "2026-09-26T00:00:00Z"
            }
          ]
        });
      }
      if (path.endsWith("/api/v1/solutions")) {
        return response({
          items: [
            {
              id: "sol-1",
              name: "分类服务",
              version: "1",
              task_id: "ocr",
              task_version: "1",
              provider: "openai-compatible",
              solution_template_id: "openai-compatible-chat",
              solution_template_version: "1",
              parameter_hash: "sha256:params",
              resolved_parameters: {
                base_url: "https://api.example.com/v1",
                temperature: 0
              },
              manifest: {
                api_version: "solutionbench/v1",
                kind: "Solution",
                name: "分类服务",
                version: "1",
                provider: "openai-compatible",
                task: { id: "ocr", kind: "ocr", version: "1" },
                mapping: {
                  version: "solutionbench/mapping/v1",
                  input: { input: "$.case.input" },
                  output: { output: "$.choices[0].message.content" }
                },
                config: {
                  base_url: "https://api.example.com/v1",
                  temperature: 0
                }
              },
              created_at: "2026-09-26T00:00:00Z"
            }
          ]
        });
      }
      if (
        path.includes("/api/v1/datasets") ||
        path.includes("/api/v1/plans") ||
        path.includes("/api/v1/runs")
      ) {
        return response({ items: [] });
      }
      return response({});
    })
  );
}

describe("App", { timeout: 10_000 }, () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.setItem("solutionbench.language", "zh-CN");
    installFetch();
  });

  it("exposes the new public workflow without legacy resources", async () => {
    renderApp();

    expect(await screen.findByRole("heading", { name: "资源总览" })).toBeInTheDocument();
    for (const label of [
      "总览",
      "方案模板",
      "评测模板",
      "数据集",
      "任务",
      "方案",
      "评测计划",
      "运行结果"
    ]) {
      expect(
        screen.getByRole("link", { name: new RegExp(`^${label}$`) })
      ).toBeInTheDocument();
    }
    for (const removed of ["Provider", "Stage Kit", "Rubric", "模板"]) {
      expect(
        screen.queryByRole("link", { name: new RegExp(`^${removed}$`) })
      ).not.toBeInTheDocument();
    }
  });

  it("opens template authoring directly and preserves export", async () => {
    renderApp();
    fireEvent.click(await screen.findByRole("link", { name: "方案模板" }));
    fireEvent.click(await screen.findByRole("button", { name: "编辑 OpenAI 兼容对话" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "编辑方案模板" })).toBeInTheDocument();
    expect(within(dialog).getByRole("textbox", { name: "名称" })).toHaveValue("OpenAI Compatible Chat");
    expect(within(dialog).getByRole("button", { name: "导出 JSON" })).toBeInTheDocument();
    expect(within(dialog).queryByRole("button", { name: "编辑方案模板" })).not.toBeInTheDocument();
    fireEvent.click(
      dialog.querySelector('[data-editor-target="parameters"] button')!
    );
    expect(dialog.querySelectorAll(".template-parameter-editor .field-list-row")).toHaveLength(2);
    expect(within(dialog).getAllByDisplayValue("base_url")).toHaveLength(1);
    expect(within(dialog).getAllByDisplayValue("temperature")).toHaveLength(1);
  });

  it("opens evaluation metrics in the editor", async () => {
    renderApp();
    fireEvent.click(await screen.findByRole("link", { name: "评测模板" }));
    fireEvent.click(await screen.findByRole("button", { name: "编辑 分类评测" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "编辑评测模板" })).toBeInTheDocument();
    fireEvent.click(
      dialog.querySelector('[data-editor-target="metrics"] button')!
    );
    expect(within(dialog).getByRole("textbox", { name: "指标名称" })).toHaveValue("accuracy");
    expect(within(dialog).getByRole("button", { name: "编辑指标 accuracy" })).toBeInTheDocument();
  });

  it("keeps saved Solution configuration beside the editable draft", async () => {
    renderApp();
    fireEvent.click(await screen.findByRole("link", { name: "方案" }));
    fireEvent.click(await screen.findByRole("button", { name: "编辑 分类服务" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByRole("textbox", { name: "方案实例名称" })).toHaveValue("分类服务");
    fireEvent.click(within(dialog).getByRole("tab", { name: "固化快照" }));
    await waitFor(() => expect(within(dialog).getByText("来源模板", { exact: true })).toBeVisible());
    expect(within(dialog).getByText("目标任务", { exact: true })).toBeVisible();
    fireEvent.click(within(dialog).getByRole("tab", { name: "执行配置" }));
    expect(dialog.querySelector(".solution-config-code")?.textContent).toContain("temperature");
    fireEvent.click(within(dialog).getByRole("tab", { name: "配置" }));
    expect(within(dialog).getByRole("textbox", { name: "方案实例名称" })).toHaveValue("分类服务");
  });

  it("opens Task contracts for editing without metric configuration", async () => {
    renderApp();
    fireEvent.click(await screen.findByRole("link", { name: "任务" }));
    fireEvent.click(await screen.findByRole("button", { name: "编辑 OCR" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("textbox", { name: "名称" })).toHaveValue("OCR");
    fireEvent.click(
      dialog.querySelector('[data-editor-target="contract"] button')!
    );
    expect(within(dialog).getByRole("heading", { name: "数据契约" })).toBeVisible();
    expect(within(dialog).getByText("参考输出结构", { exact: true })).toBeVisible();
    expect(within(dialog).getByText("资源附件结构", { exact: true })).toBeVisible();
    expect(within(dialog).queryByText("指标配置")).not.toBeInTheDocument();
  });

  it("switches the complete interface to English", async () => {
    renderApp();

    fireEvent.click(await screen.findByRole("button", { name: "切换语言" }));
    expect(await screen.findByRole("heading", { name: "Resource overview" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Solution templates" })).toBeInTheDocument();
    expect(screen.queryByText("资源总览")).not.toBeInTheDocument();
  });
});

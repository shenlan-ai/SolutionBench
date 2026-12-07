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
                },
                {
                  name: "total_tokens",
                  version: "1",
                  direction: "lower",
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

function navigationItem(name: string) {
  return screen.findByRole("row", { name });
}

async function expectRoutedEditor(title: string, catalog: string, catalogPath: string) {
  expect(await screen.findByRole("heading", { name: title })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  const breadcrumb = screen.getByRole("navigation", { name: "面包屑导航" });
  expect(within(breadcrumb).getByRole("link", { name: "本地工作台" })).toHaveAttribute("href", "/overview");
  expect(within(breadcrumb).getByRole("link", { name: catalog })).toHaveAttribute("href", catalogPath);
  expect(breadcrumb.querySelector('strong[aria-current="page"]')).toHaveTextContent(title);
}

describe("App", () => {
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
      "定时任务",
      "运行结果"
    ]) {
      expect(await navigationItem(label)).toBeInTheDocument();
    }
    for (const removed of ["Provider", "Stage Kit", "Rubric", "模板"]) {
      expect(screen.queryByRole("row", { name: removed })).not.toBeInTheDocument();
    }
  });

  it("opens template authoring directly and preserves export", async () => {
    renderApp();
    fireEvent.click(await navigationItem("方案模板"));
    fireEvent.click(await screen.findByRole("button", { name: "编辑 OpenAI 兼容对话" }));
    await expectRoutedEditor("编辑方案模板", "方案模板", "/solution-templates");
    expect(screen.getByRole("textbox", { name: "名称" })).toHaveValue("OpenAI Compatible Chat");
    expect(screen.getByRole("button", { name: "导出 JSON" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "编辑方案模板" })).not.toBeInTheDocument();
    fireEvent.click(
      document.querySelector('[data-editor-target="parameters"] button')!
    );
    const templateParameterEditor = document.querySelector(".template-parameter-editor") as HTMLElement;
    const builtinParameter = templateParameterEditor.querySelector<HTMLElement>(
      '[data-builtin-parameter="name"]'
    )!;
    expect(builtinParameter).toHaveAttribute("data-state", "open");
    expect(templateParameterEditor.querySelectorAll(".parameter-form-item")).toHaveLength(3);
    expect(templateParameterEditor.querySelector(".parameter-reference-columns")).not.toBeInTheDocument();
    expect(templateParameterEditor.querySelector(".parameter-reference-list")).not.toBeInTheDocument();
    expect(templateParameterEditor.querySelector("table")).not.toBeInTheDocument();

    const parameterList = document.querySelector(".parameter-form-list") as HTMLElement;
    const parameterBubbles = parameterList.querySelectorAll<HTMLElement>(".parameter-form-item");
    expect(parameterBubbles).toHaveLength(2);
    expect(parameterBubbles[0]).toHaveAttribute("data-state", "open");
    expect(parameterBubbles[1]).toHaveAttribute("data-state", "open");
    expect(parameterList.querySelector(':scope > [data-slot="table"]')).not.toBeInTheDocument();
    expect(parameterList.querySelector(':scope > [data-slot="table-head"]')).not.toBeInTheDocument();
    expect(parameterList.querySelector(':scope > [data-slot="search-field-trigger"]')).not.toBeInTheDocument();

    fireEvent.click(within(builtinParameter).getByRole("button", { name: "收起 name" }));
    expect(builtinParameter).toHaveAttribute("data-state", "closed");
    expect(parameterBubbles[0]).toHaveAttribute("data-state", "open");
    fireEvent.click(within(builtinParameter).getByRole("button", { name: "展开 name" }));
    expect(builtinParameter).toHaveAttribute("data-state", "open");

    fireEvent.click(within(parameterBubbles[0]!).getByRole("button", { name: "收起 base_url" }));
    expect(parameterBubbles[0]).toHaveAttribute("data-state", "closed");
    expect(parameterBubbles[1]).toHaveAttribute("data-state", "open");
    fireEvent.click(within(parameterBubbles[0]!).getByRole("button", { name: "展开 base_url" }));
    expect(parameterBubbles[0]).toHaveAttribute("data-state", "open");

    fireEvent.click(within(parameterBubbles[0]!).getByRole("button", { name: "编辑: 参数名称" }));
    expect(within(parameterBubbles[0]!).getByDisplayValue("base_url")).toBeInTheDocument();
    fireEvent.click(within(parameterBubbles[1]!).getByRole("button", { name: "编辑: 参数名称" }));
    expect(within(parameterBubbles[1]!).getByDisplayValue("temperature")).toBeInTheDocument();

    const parameterDescription = parameterBubbles[0]!.querySelector<HTMLTextAreaElement>(".parameter-editor-body textarea")!;
    fireEvent.change(parameterDescription, { target: { value: "Draft description" } });
    const parameterName = within(parameterBubbles[0]!).getByRole("textbox", { name: "参数名称" });
    fireEvent.input(parameterName, { target: { value: "temperature" } });
    fireEvent.blur(parameterName);
    expect(parameterName).toHaveAttribute("aria-invalid", "true");
    fireEvent.click(within(parameterBubbles[0]!).getByRole("button", { name: "收起 base_url" }));
    expect(parameterBubbles[0]).toHaveAttribute("data-state", "closed");
    expect(parameterBubbles[0]!.querySelector(".content-disclosure-body")).toHaveAttribute("hidden");
    expect(parameterBubbles[0]!.querySelector<HTMLTextAreaElement>(".parameter-editor-body textarea")).toHaveValue("Draft description");
    fireEvent.click(within(parameterBubbles[0]!).getByRole("button", { name: "展开 base_url" }));
    expect(parameterBubbles[0]).toHaveAttribute("data-state", "open");
    expect(parameterBubbles[0]!.querySelector<HTMLTextAreaElement>(".parameter-editor-body textarea")).toHaveValue("Draft description");
    expect(within(parameterBubbles[0]!).getByRole("textbox", { name: "参数名称" })).toHaveAttribute("aria-invalid", "true");
  });

  it("opens evaluation metrics in the editor", async () => {
    renderApp();
    fireEvent.click(await navigationItem("评测模板"));
    fireEvent.click(await screen.findByRole("button", { name: "编辑 分类评测" }));
    await expectRoutedEditor("编辑评测模板", "评测模板", "/evaluation-templates");
    expect(screen.queryByRole("textbox", { name: "唯一 ID" })).not.toBeInTheDocument();
    expect(screen.queryByText("资源标识（高级）")).not.toBeInTheDocument();
    fireEvent.click(
      document.querySelector('[data-editor-target="metrics"] button')!
    );
    const metricList = document.querySelector(".template-metric-list") as HTMLElement;
    const metricBubbles = metricList.querySelectorAll<HTMLElement>(".template-metric-bubble");
    expect(metricBubbles).toHaveLength(2);
    const firstMetricDisclosure = metricBubbles[0]!.querySelector<HTMLElement>(".content-disclosure")!;
    const secondMetricDisclosure = metricBubbles[1]!.querySelector<HTMLElement>(".content-disclosure")!;
    expect(firstMetricDisclosure).toHaveAttribute("data-state", "open");
    expect(secondMetricDisclosure).toHaveAttribute("data-state", "open");
    expect(within(metricBubbles[0]!).getByText("指标范围", { exact: true })).toBeVisible();
    expect(within(metricBubbles[1]!).getByText("指标范围", { exact: true })).toBeVisible();
    expect(metricList.querySelector(':scope > [data-slot="table"]')).not.toBeInTheDocument();
    expect(metricList.querySelector(':scope > [data-slot="table-head"]')).not.toBeInTheDocument();
    expect(metricList.querySelector(':scope > [data-slot="search-field-trigger"]')).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "编辑指标 accuracy" })).not.toBeInTheDocument();

    fireEvent.click(within(metricBubbles[0]!).getByRole("button", { name: "收起 accuracy" }));
    expect(firstMetricDisclosure).toHaveAttribute("data-state", "closed");
    expect(secondMetricDisclosure).toHaveAttribute("data-state", "open");
    fireEvent.click(within(metricBubbles[0]!).getByRole("button", { name: "展开 accuracy" }));
    expect(firstMetricDisclosure).toHaveAttribute("data-state", "open");

    const jsonDisclosure = document.querySelector(
      ".template-metric-json-disclosure"
    ) as HTMLElement;
    expect(jsonDisclosure).toHaveAttribute("data-state", "closed");
    fireEvent.click(within(jsonDisclosure).getByRole("button", { name: "高级指标定义（JSON）" }));
    const metricJSON = screen.getByRole("textbox", { name: "完整指标定义" });
    expect(metricJSON).toBeVisible();
    fireEvent.change(metricJSON, { target: { value: "[" } });
    expect(metricJSON).toHaveValue("[");
    expect(metricList).not.toBeInTheDocument();
    expect(document.querySelector(".template-metric-configuration .inline-error")).toHaveTextContent(
      "JSON"
    );
    fireEvent.change(metricJSON, {
      target: {
        value: JSON.stringify([
          { name: "accuracy", version: "1", direction: "higher", scope: "aggregate" },
          { name: "total_tokens", version: "1", direction: "lower", scope: "aggregate" }
        ])
      }
    });
    expect(document.querySelector(".template-metric-list")).toBeInTheDocument();
    expect(document.querySelectorAll(".template-metric-bubble")).toHaveLength(2);

    const accuracyBubble = () => document.querySelector<HTMLElement>(
      '.template-metric-bubble[data-list-reorder-index="0"]'
    )!;
    const accuracyNameEditor = () => accuracyBubble().querySelector<HTMLElement>(
      ".content-disclosure-heading .field-list-name-editor"
    )!;
    const accuracyDisclosure = () => accuracyBubble().querySelector<HTMLElement>(".content-disclosure")!;
    fireEvent.click(within(accuracyNameEditor()).getByRole("button", { name: "编辑: 指标名称" }));
    let metricName = within(accuracyNameEditor()).getByRole("textbox", { name: "指标名称" });
    fireEvent.change(metricName, { target: { value: "discarded_name" } });
    fireEvent.keyDown(metricName, { key: "Escape", code: "Escape" });
    expect(accuracyNameEditor().querySelector('[data-slot="inline-edit-value"]')).toHaveTextContent(
      "accuracy"
    );

    fireEvent.click(within(accuracyNameEditor()).getByRole("button", { name: "编辑: 指标名称" }));
    metricName = within(accuracyNameEditor()).getByRole("textbox", { name: "指标名称" });
    fireEvent.change(metricName, { target: { value: "accuracy_v2" } });
    fireEvent.blur(metricName);
    expect(accuracyNameEditor().querySelector('[data-slot="inline-edit-value"]')).toHaveTextContent(
      "accuracy_v2"
    );

    fireEvent.click(within(accuracyNameEditor()).getByRole("button", { name: "编辑: 指标名称" }));
    metricName = within(accuracyNameEditor()).getByRole("textbox", { name: "指标名称" });
    fireEvent.input(metricName, { target: { value: "total_tokens" } });
    fireEvent.blur(metricName);
    expect(within(accuracyNameEditor()).getByRole("textbox", { name: "指标名称" })).toHaveAttribute(
      "aria-invalid",
      "true"
    );
    expect(within(accuracyNameEditor()).getByRole("textbox", { name: "指标名称" })).toBeVisible();

    fireEvent.change(within(accuracyBubble()).getByRole("textbox", { name: "版本" }), {
      target: { value: "2" }
    });
    fireEvent.click(within(accuracyBubble()).getByRole("button", { name: "收起 accuracy_v2" }));
    expect(accuracyDisclosure()).toHaveAttribute("data-state", "closed");
    expect(accuracyBubble().querySelector(".content-disclosure-body")).toHaveAttribute("hidden");
    expect(accuracyBubble().querySelector<HTMLInputElement>(".content-disclosure-body input[aria-label=\"版本\"]")).toHaveValue("2");
    fireEvent.click(within(accuracyBubble()).getByRole("button", { name: "展开 accuracy_v2" }));
    expect(accuracyDisclosure()).toHaveAttribute("data-state", "open");
    expect(accuracyBubble().querySelector<HTMLInputElement>(".content-disclosure-body input[aria-label=\"版本\"]")).toHaveValue("2");
    expect(within(accuracyNameEditor()).getByRole("textbox", { name: "指标名称" })).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });

  it("keeps saved Solution configuration beside the editable draft", async () => {
    renderApp();
    fireEvent.click(await navigationItem("方案"));
    fireEvent.click(await screen.findByRole("button", { name: "编辑 分类服务" }));
    await expectRoutedEditor("编辑方案", "方案实例", "/solutions");
    expect(await screen.findByRole("textbox", { name: "方案实例名称" })).toHaveValue("分类服务");
    fireEvent.click(screen.getByRole("tab", { name: "固化快照" }));
    await waitFor(() => expect(screen.getByText("来源模板", { exact: true })).toBeVisible());
    expect(screen.getByText("目标任务", { exact: true })).toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: "执行配置" }));
    expect(document.querySelector(".solution-config-code")?.textContent).toContain("temperature");
    fireEvent.click(screen.getByRole("tab", { name: "配置" }));
    expect(screen.getByRole("textbox", { name: "方案实例名称" })).toHaveValue("分类服务");
  });

  it("opens Task contracts for editing without metric configuration", async () => {
    renderApp();
    fireEvent.click(await navigationItem("任务"));
    fireEvent.click(await screen.findByRole("button", { name: "编辑 OCR" }));
    await expectRoutedEditor("编辑 Task", "任务目录", "/tasks");
    expect(screen.getByRole("textbox", { name: "名称" })).toHaveValue("OCR");
    expect(screen.queryByRole("textbox", { name: "唯一 ID" })).not.toBeInTheDocument();
    expect(screen.queryByText("资源标识（高级）")).not.toBeInTheDocument();
    fireEvent.click(
      document.querySelector('[data-editor-target="contract"] button')!
    );
    expect(screen.getByRole("heading", { name: "数据契约" })).toBeVisible();
    expect(screen.getByText("参考输出结构", { exact: true })).toBeVisible();
    expect(screen.getByText("资源附件结构", { exact: true })).toBeVisible();
    expect(screen.queryByText("指标配置")).not.toBeInTheDocument();
  });

  it("opens new resource authoring on a routed page", async () => {
    renderApp();
    fireEvent.click(await navigationItem("任务"));
    fireEvent.click(await screen.findByRole("button", { name: "新建任务" }));
    await expectRoutedEditor("新建任务", "任务目录", "/tasks");
    expect(screen.getByRole("textbox", { name: "名称" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "唯一 ID" })).not.toBeInTheDocument();
    expect(screen.queryByText("资源标识（高级）")).not.toBeInTheDocument();
  });

  it("switches the complete interface to English", async () => {
    renderApp();

    fireEvent.click(await screen.findByRole("button", { name: "切换语言" }));
    expect(await screen.findByRole("heading", { name: "Resource overview" })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: "Solution templates" })).toBeInTheDocument();
    expect(screen.queryByText("资源总览")).not.toBeInTheDocument();
  });
});

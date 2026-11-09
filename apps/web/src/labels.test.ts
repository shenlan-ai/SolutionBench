import { describe, expect, it } from "vitest";

import { getLanguage, translate } from "./i18n";
import {
  datasetVersionLabel,
  datasetVersionStatusLabel,
  localizedTemplateValue,
  nameFor,
  reviewModeLabel,
  reviewStatusLabel,
  reviewVerdictLabel,
  reviewVisibilityLabel,
  runDisplayTitle
} from "./labels";

describe("human-readable labels", () => {
  it("uses names and never falls back to internal IDs", () => {
    expect(nameFor([{ id: "task_1", name: "发票 OCR" }], "task_1", "未知任务")).toBe(
      "发票 OCR"
    );
    expect(nameFor([{ id: "task_1", name: "发票 OCR" }], "missing", "未知任务")).toBe(
      "未知任务"
    );
  });

  it("resolves a dataset version without showing version IDs", () => {
    expect(
      datasetVersionLabel(
        [{ id: "dataset_1", name: "生产票据", description: "", created_at: "" }],
        [
          {
            datasetID: "dataset_1",
            items: [
              {
                id: "dsv_1",
                dataset_id: "dataset_1",
                version: 3,
                case_count: 20,
                status: "active",
                content_hash: "secret"
              }
            ]
          }
        ],
        "dsv_1"
      )
    ).toBe("生产票据 v3");
  });

  it("builds run titles from task and solution names", () => {
    expect(
      runDisplayTitle(
        {
          id: "run_1",
          task_id: "task_1",
          solution_id: "solution_1",
          dataset_version_id: "dsv_1",
          status: "succeeded",
          total_cases: 1,
          completed_cases: 1,
          failed_cases: 0,
          baseline: false,
          created_at: "2026-09-25T00:00:00Z",
          summary: { metrics: [], usage: {}, cost: {} }
        },
        [{ id: "task_1", name: "OCR", version: "1", kind: "ocr", labels: [] }],
        [
          {
            id: "solution_1",
            name: "云厂商 A",
            version: "1",
            task_id: "task_1",
            provider: "http"
          }
        ]
      )
    ).toBe("OCR · 云厂商 A");
  });

  it("localizes known statuses while preserving unknown values", () => {
    expect(datasetVersionStatusLabel("confirmed")).toBe("已确认");
    expect(datasetVersionStatusLabel("active")).toBe("已启用");
    expect(reviewStatusLabel("open")).toBe("进行中");
    expect(reviewModeLabel("accept-reject")).toBe("通过或不通过");
    expect(reviewVisibilityLabel("input-only")).toBe("仅输入");
    expect(reviewVerdictLabel("uncertain")).toBe("不确定");
    expect(datasetVersionStatusLabel("future-status")).toBe("future-status");
  });

  it("only translates built-in template metadata", () => {
    expect(localizedTemplateValue("资源总览", "user", "未提供说明")).toBe("资源总览");
    expect(localizedTemplateValue("资源总览", "builtin", "未提供说明")).toBe(
      translate(getLanguage(), "资源总览")
    );
  });
});

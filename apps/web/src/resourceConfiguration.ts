import type { ConfigurationField } from "./configurationEditing";
import type { Task } from "./types";

const text = (label: string, extra: Partial<ConfigurationField> = {}): ConfigurationField => ({ label, type: "string", fixed: true, ...extra });
const number = (
  label: string,
  extra: Partial<ConfigurationField> = {}
): ConfigurationField => ({
  label,
  type: "number",
  fixed: true,
  step: 0.01,
  formatOptions: { maximumFractionDigits: 12 },
  ...extra
});
const integer = (label: string): ConfigurationField =>
  number(label, { step: 1, formatOptions: { maximumFractionDigits: 0 } });
const flag = (label: string): ConfigurationField => ({ label, type: "boolean", fixed: true });
const strings = (label: string): ConfigurationField => ({ label, type: "array", fixed: true, item: { type: "string", fixed: true } });
const object = (label: string, fields: Record<string, ConfigurationField> = {}, extra: Partial<ConfigurationField> = {}): ConfigurationField => ({ label, type: "object", fields, fixed: true, ...extra });
const list = (label: string, fields: Record<string, ConfigurationField>, initial: unknown): ConfigurationField => ({ label, type: "array", fixed: true, item: { type: "object", fields, initial, fixed: true } });

export const schemaDefinition: ConfigurationField = {
  presentation: "schema",
  type: "object", fixed: true, fields: value => ({
    type: text("数据类型", { width: "compact", options: ["object", "string", "number", "integer", "boolean", "array", "null"], optionLabels: { object: "对象", string: "文本", number: "数值", integer: "整数", boolean: "布尔值", array: "列表", null: "空值" }, fixed: false,
      item: { fixed: true, options: ["object", "string", "number", "integer", "boolean", "array", "null"], optionLabels: { object: "对象", string: "文本", number: "数值", integer: "整数", boolean: "布尔值", array: "列表", null: "空值" } } }),
    "x-unit": text("单位", { width: "compact" }), title: text("标题"), description: text("说明", { multiline: true }),
    properties: object("字段定义", {}, { additional: { ...schemaDefinition, initial: { type: "string" } } }),
    required: { ...strings("必填字段"), item: { type: "string", fixed: true, choices: Object.keys(value.properties && typeof value.properties === "object" ? value.properties : {}).map(key => ({ value: key, label: key })) } }, items: { ...schemaDefinition, label: "条目结构" },
    additionalProperties: { ...schemaDefinition, label: "允许额外字段", type: "boolean", fixed: false }, enum: { label: "枚举值", type: "array" },
    format: text("格式"), pattern: text("匹配表达式"), default: text("默认值", { fixed: false }),
    minimum: number("最小值"), maximum: number("最大值"), minLength: integer("最小长度"), maxLength: integer("最大长度"),
    minItems: integer("最小项数"), maxItems: integer("最大项数"), uniqueItems: flag("条目唯一"),
    anyOf: { label: "满足任一结构", type: "array", item: schemaDefinition },
    oneOf: { label: "仅满足一个结构", type: "array", item: schemaDefinition },
    allOf: { label: "满足全部结构", type: "array", item: schemaDefinition },
    $ref: text("结构引用"), $defs: object("结构定义", {}, { additional: schemaDefinition })
  })
};

export const taskContractDefinition = object("数据契约", {
  input_schema: { ...schemaDefinition, label: "输入契约" }, output_schema: { ...schemaDefinition, label: "输出契约" },
  reference_schema: { ...schemaDefinition, label: "参考输出结构", hint: "定义评测对照的标准答案格式，例如分类标签或正确转写。实际参考输出保存在数据集中。无需标准答案时可留空。" },
  asset_schema: { ...schemaDefinition, label: "资源附件结构", hint: "定义图片、音频、PDF 等附件引用的格式。实际文件通过数据集关联，此处不上传文件。纯文本任务可留空。" }
}, { presentation: "contract" });

const parameterFields: Record<string, ConfigurationField> = {
  name: text("参数名称"), description: text("参数说明"), type: text("参数类型", { width: "compact", options: ["string", "string-list", "boolean", "object", "integer", "number"] }),
  required: flag("必填参数"), advanced: flag("高级参数"), default: text("默认值", { fixed: false }), options: strings("枚举选项"),
  minimum: number("最小值"), maximum: number("最大值"), min_items: integer("最小项数")
};
export const parameterListDefinition = list("模板参数", parameterFields, { name: "", description: "", type: "string", required: false });

const metricFields: Record<string, ConfigurationField> = {
  name: text("指标名称"), version: text("版本", { width: "compact" }), description: text("说明"),
  direction: text("优化方向", { options: ["higher", "lower", "target"], optionLabels: { higher: "越高越好", lower: "越低越好", target: "接近目标" } }), unit: text("单位", { width: "compact" }),
  scope: text("指标范围", { options: ["case", "aggregate", "slice"], optionLabels: { case: "逐题", aggregate: "整体", slice: "切片" } }),
  aggregation: text("聚合方式", { options: ["mean", "sum", "count", "rate", "percentile"], optionLabels: { mean: "平均值", sum: "总和", count: "计数", rate: "比率", percentile: "百分位" } }),
  evaluator: object("评分算法", {
    type: text("算法类型", { options: ["exact-match", "contains", "regex", "numeric-tolerance", "json-path-equals", "weighted-fields"], optionLabels: { "exact-match": "完全匹配", contains: "包含文本", regex: "正则匹配", "numeric-tolerance": "数值容差", "json-path-equals": "字段值相等", "weighted-fields": "多字段加权" } }),
    kind: text("算法类型"), output_path: text("输出路径"), reference_path: text("参考路径"),
    expected: text("期望值", { fixed: false }), pattern: text("匹配表达式"), tolerance: number("容差"),
    normalize: flag("归一化"), case_sensitive: flag("区分大小写"), trim_space: flag("去除首尾空白")
  })
};
export const metricsDefinition = list("指标定义", metricFields, { name: "", version: "1", direction: "higher" });

export const pluginDefinition = object("指标插件", {
  artifact_id: text("代码产物引用"), entrypoint: text("入口函数"), dependencies: strings("依赖"), runtime_image: text("运行镜像"),
  network_allowlist: strings("网络白名单"), timeout_seconds: number("超时秒数"), memory_mb: number("内存 MB"), cpus: number("CPU 数量")
});
export const humanReviewDefinition = object("人工评审配置", {
  review_mode: text("评审模式", { options: ["accept-reject", "rubric-score", "label-annotation", "pairwise-preference"], optionLabels: { "accept-reject": "通过或拒绝", "rubric-score": "量表评分", "label-annotation": "标签标注", "pairwise-preference": "成对偏好" } }),
  reviewers_per_case: integer("每题评审人数"), require_adjudication: flag("要求仲裁"),
  visibility: text("可见范围", { options: ["input-only", "blind-output", "full-context"], optionLabels: { "input-only": "仅输入", "blind-output": "匿名输出", "full-context": "完整上下文" } }),
  output_schema: { ...schemaDefinition, label: "输出契约" }, publish_mapping: object("发布映射", {}, { additional: { type: "string" } })
});
const mapping = object("输入输出映射", {
  version: text("版本", { width: "compact" }), input: object("输入映射", {}, { additional: { type: "string" } }), output: object("输出映射", {}, { additional: { type: "string" } })
});
export const manifestDefinition = object("模板 Manifest", {
  api_version: text("协议版本"), kind: text("资源种类"), name: text("名称"), version: text("版本", { width: "compact" }),
  provider: text("执行方式", { options: ["http", "openai-compatible", "python-code"] }),
  task: object("任务引用", { id: text("任务 ID"), kind: text("Task 类型"), version: text("任务版本", { width: "compact" }) }), mapping,
  config: object("执行配置", {
    endpoint: text("服务地址"), base_url: text("服务基础地址"), method: text("HTTP 方法", { width: "compact", options: ["GET", "POST", "PUT", "PATCH", "DELETE"] }),
    headers: object("请求头"), body: object("请求体"), model: text("模型"), api_key: text("Secret 引用"),
    code: text("Python 代码", { multiline: true }), entrypoint: text("入口函数"), requirements: strings("依赖"),
    secrets: object("Secret 引用"), network_allowlist: strings("网络白名单"), allow_network: flag("允许网络"),
    timeout_seconds: number("超时秒数"), memory_mb: number("内存 MB"), cpus: number("CPU 数量")
  }), runtime: object("运行限制", { timeout_seconds: number("超时秒数"), memory_mb: number("内存 MB"), cpus: number("CPU 数量") })
});

const metricBinding = { name: text("指标名称"), enabled: flag("启用"), variable_bindings: object("变量映射", {}, { additional: { type: "string" } }) };
const slices = list("切片", { field: text("切片字段"), values: strings("切片值"), holdout: flag("保留集"), challenge: flag("挑战集") }, { field: "", values: [] });
export const executionPolicyDefinition = object("执行策略", {
  version: text("策略版本", { readOnly: true }),
  concurrency: integer("并发度"), retry_limit: integer("重试上限"), request_timeout_ms: integer("请求超时毫秒"),
  rate_limit_per_second: integer("每秒请求上限"), warmup_count: integer("预热次数"), case_limit: integer("题目上限"),
  cold_start: flag("冷启动"), graceful_failure: flag("允许单题失败")
}, { closed: true });
export const planDefinition = object("计划配置", {
  task_id: text("任务 ID"), task_version: text("任务版本", { width: "compact" }), dataset_version_id: text("数据集版本 ID"),
  solution_revisions: list("方案修订", { solution_id: text("方案 ID"), version: text("版本", { width: "compact" }), candidate_snapshot_id: text("候选快照 ID") }, { solution_id: "", version: "1" }),
  candidate_solution_ids: strings("候选方案 ID"),
  evaluation_bindings: list("评测绑定", {
    name: text("绑定名称"), version: text("版本", { width: "compact" }), template_id: text("评测模板 ID"), template_version: text("模板版本", { width: "compact" }), parameters: object("评测参数"),
    metrics: list("指标配置", metricBinding, { name: "" }), slices
  }, { name: "", template_id: "", template_version: "1", metrics: [] }),
  repetitions: integer("重复次数"), random_seed: integer("随机种子"), slices,
  execution_policy: executionPolicyDefinition, decision_policy: object("决策策略", { version: text("策略版本", { options: ["decision-policy/v1"], optionLabels: { "decision-policy/v1": "标准决策策略（v1）" } }) }),
  metric_policy: object("指标策略"), review_policy: object("评审策略"), gate_policy: object("准入策略"), judge_policy: object("裁判策略")
});

export const datasetMetadataDefinition = object("数据集信息", { name: text("名称", { fixed: true }), description: text("说明", { multiline: true, fixed: true }) }, { closed: true });

export function schemaFieldPaths(schema: Record<string, unknown> | undefined, prefix = "", depth = 0): string[] {
  if (!schema || depth > 12) return [];
  const properties = schema.properties && typeof schema.properties === "object" && !Array.isArray(schema.properties) ? schema.properties as Record<string, unknown> : {};
  return Object.entries(properties).flatMap(([key, field]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return [path, ...schemaFieldPaths(field && typeof field === "object" && !Array.isArray(field) ? field as Record<string, unknown> : undefined, path, depth + 1)];
  });
}

export function manifestDefinitionForTasks(tasks: Task[]): ConfigurationField {
  const fields = manifestDefinition.fields as Record<string, ConfigurationField>;
  return { ...manifestDefinition, fields: { ...fields, task: { ...fields.task, fields: value => {
    const dynamic = value.id === "placeholder" || (typeof value.id === "string" && value.id.includes("{{"));
    return {
      id: text("评测任务", dynamic ? { readOnly: true, displayValue: "由方案实例选择任务" } : {
        choices: tasks.map(task => ({ value: task.id, label: `${task.name} · v${task.version}` })),
        onValueChange: (record, id) => {
          const task = tasks.find(item => item.id === id);
          return task ? { ...record, id: task.id, version: task.version, ...(Object.hasOwn(record, "kind") ? { kind: task.kind } : {}) } : record;
        }
      }),
      kind: text("Task 类型", { readOnly: true, ...(dynamic ? { displayValue: "由方案实例选择任务" } : {}) }),
      version: text("任务版本", { readOnly: true, ...(dynamic ? { displayValue: "随所选任务自动确定" } : {}) })
    };
  } } } };
}

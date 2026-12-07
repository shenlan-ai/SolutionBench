let generatedIDSuffix = 0;

function snowflakeLikeID(): string {
  generatedIDSuffix = (generatedIDSuffix + 1) % 4096;
  return `${Date.now()}${String(generatedIDSuffix).padStart(4, "0")}`;
}

export const task = {
  id: "text-classification",
  name: "文本分类",
  version: "1",
  kind: "text-classification",
  labels: ["production"],
  input_schema: { type: "object", properties: { text: { type: "string" } } },
  output_schema: { type: "object", properties: { output: { type: "string" } } },
  reference_schema: { type: "object", properties: { output: { type: "string" } } },
  asset_schema: {}
};

export const catalogPlans = [
  {
    id: "plan-1",
    name: "分类服务对比",
    version: "1",
    task_id: task.id,
    task_version: "1",
    dataset_version_id: "version-1",
    candidate_solution_ids: ["sol-1"],
    solution_revisions: [{ solution_id: "sol-1", version: "1" }],
    evaluation_bindings: [
      {
        name: "准确率",
        template_id: "classification-evaluation",
        template_version: "1",
        metrics: [{ name: "accuracy" }]
      }
    ],
    repetitions: 1,
    random_seed: 42,
    execution_policy: { concurrency: 2 },
    decision_policy: {},
    configuration_hash: "sha256:plan-1",
    created_at: "2026-09-26T00:00:00Z"
  },
  {
    id: "plan-2",
    name: "夜间质量回归",
    version: "1",
    task_id: task.id,
    task_version: "1",
    dataset_version_id: "version-1",
    candidate_solution_ids: ["sol-1"],
    solution_revisions: [{ solution_id: "sol-1", version: "1" }],
    evaluation_bindings: [],
    repetitions: 1,
    random_seed: 7,
    execution_policy: { concurrency: 1 },
    decision_policy: {},
    configuration_hash: "sha256:plan-2",
    created_at: "2026-09-27T00:00:00Z"
  }
];

export const scheduleFixtures = [
  {
    id: "schedule-1",
    plan_id: "plan-1",
    name: "每日分类回归",
    enabled: true,
    cadence: "daily",
    timezone: "Asia/Shanghai",
    next_run_at: "2026-10-27T01:30:00Z",
    notification_policy: "regressions",
    idempotency_window_seconds: 3600,
    created_at: "2026-10-20T00:00:00Z",
    updated_at: "2026-10-20T00:00:00Z"
  },
  {
    id: "schedule-2",
    plan_id: "plan-2",
    name: "每周质量检查",
    enabled: true,
    cadence: "weekly",
    timezone: "UTC",
    next_run_at: "2026-11-02T09:00:00Z",
    notification_policy: "failures",
    idempotency_window_seconds: 7200,
    created_at: "2026-10-21T00:00:00Z",
    updated_at: "2026-10-21T00:00:00Z"
  }
];

export const planLinkedRuns = [
  {
    id: "run-plan-1-new",
    plan_id: "plan-1",
    plan_execution_id: "execution-plan-1",
    task_id: task.id,
    dataset_version_id: "version-1",
    solution_id: "sol-1",
    status: "succeeded",
    total_cases: 10,
    completed_cases: 10,
    failed_cases: 0,
    baseline: false,
    created_at: "2026-10-24T00:00:00Z",
    started_at: "2026-10-24T00:00:00Z",
    completed_at: "2026-10-24T00:00:05Z",
    summary: {
      execution: {
        completed_cases: 10,
        succeeded_cases: 9,
        failed_cases: 1,
        success_rate: 0.9,
        latency_mean_ms: 450
      },
      metrics: [],
      usage: {},
      cost: {}
    }
  },
  {
    id: "run-plan-2-old",
    plan_id: "plan-2",
    plan_execution_id: "execution-plan-2",
    task_id: task.id,
    dataset_version_id: "version-1",
    solution_id: "sol-1",
    status: "succeeded",
    total_cases: 10,
    completed_cases: 10,
    failed_cases: 0,
    baseline: false,
    created_at: "2026-10-22T00:00:00Z",
    started_at: "2026-10-22T00:00:00Z",
    completed_at: "2026-10-22T00:00:12Z",
    summary: {
      execution: {
        completed_cases: 10,
        succeeded_cases: 8,
        failed_cases: 2,
        success_rate: 0.8,
        latency_mean_ms: 900
      },
      metrics: [],
      usage: {},
      cost: {}
    }
  },
  {
    id: "run-unavailable-plan",
    plan_id: "plan-deleted",
    task_id: task.id,
    dataset_version_id: "version-1",
    solution_id: "sol-1",
    status: "failed",
    total_cases: 10,
    completed_cases: 4,
    failed_cases: 4,
    baseline: false,
    created_at: "2026-10-23T00:00:00Z",
    started_at: "2026-10-23T00:00:00Z",
    completed_at: "2026-10-23T00:00:20Z",
    summary: {
      execution: {
        completed_cases: 4,
        succeeded_cases: 0,
        failed_cases: 4,
        success_rate: 0,
        latency_mean_ms: null
      },
      metrics: [],
      usage: {},
      cost: {}
    }
  },
  {
    id: "run-unassociated",
    task_id: task.id,
    dataset_version_id: "version-1",
    solution_id: "sol-1",
    status: "queued",
    total_cases: 10,
    completed_cases: 0,
    failed_cases: 0,
    baseline: false,
    created_at: "2026-10-25T00:00:00Z",
    summary: {
      execution: {
        completed_cases: 0,
        succeeded_cases: 0,
        failed_cases: 0,
        success_rate: null,
        latency_mean_ms: null
      },
      metrics: [],
      usage: {},
      cost: {}
    }
  }
];

export async function mockSchedulesAndRunCatalog(
  page: import("@playwright/test").Page,
  language: "zh-CN" | "en" = "zh-CN"
) {
  await mockWorkspace(page, true, { language });
  const schedules = scheduleFixtures.map((schedule) => ({ ...schedule }));
  await page.route("**/api/v1/regression-schedules**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    if (path === "/api/v1/regression-schedules") {
      if (request.method() === "POST") {
        const body = request.postDataJSON();
        const created = {
          ...body,
          id: `schedule-${schedules.length + 1}`,
          created_at: "2026-10-26T00:00:00Z",
          updated_at: "2026-10-26T00:00:00Z"
        };
        schedules.push(created);
        return json(created, 201);
      }
      return json({ items: schedules });
    }
    const triggerMatch = path.match(/\/regression-schedules\/([^/]+)\/trigger$/);
    if (triggerMatch && request.method() === "POST") {
      const schedule = schedules.find((item) => item.id === triggerMatch[1]);
      if (!schedule) return json({ error: { message: "schedule not found" } }, 404);
      if (!schedule.enabled) {
        return json({
          executed: false,
          reason: "schedule_disabled",
          next_run_at: schedule.next_run_at
        });
      }
      return json(
        {
          executed: true,
          reused: schedule.id === "schedule-1",
          execution: {
            id: schedule.id === "schedule-1" ? "execution-reused" : "execution-created",
            plan_id: schedule.plan_id,
            plan_version: "1",
            run_group_id: "run-group-1",
            status: "queued",
            item_count: 1,
            created_at: "2026-10-26T00:00:00Z"
          }
        },
        202
      );
    }
    const scheduleMatch = path.match(/\/regression-schedules\/([^/]+)$/);
    if (scheduleMatch) {
      const index = schedules.findIndex((item) => item.id === scheduleMatch[1]);
      if (index < 0) return json({ error: { message: "schedule not found" } }, 404);
      if (request.method() === "PUT") {
        const body = request.postDataJSON();
        schedules[index] = {
          ...schedules[index],
          ...body,
          plan_id: schedules[index].plan_id,
          updated_at: "2026-10-26T01:00:00Z"
        };
        return json(schedules[index]);
      }
      return json(schedules[index]);
    }
    return json({ items: [] });
  });
  await page.route("**/api/v1/plans**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const json = (body: unknown) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
    if (path === "/api/v1/plans") return json({ items: catalogPlans });
    const plan = catalogPlans.find((item) => path === `/api/v1/plans/${item.id}`);
    if (plan) return json(plan);
    if (/\/plans\/[^/]+\/availability$/.test(path)) {
      return json({ executable: true, blockers: [] });
    }
    if (/\/plans\/[^/]+\/executions$/.test(path)) return json({ items: [] });
    return json({ items: [] });
  });
  await page.route("**/api/v1/runs**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/v1/runs") {
      return route.fulfill({ json: { items: planLinkedRuns } });
    }
    const run = planLinkedRuns.find((item) => path === `/api/v1/runs/${item.id}`);
    return route.fulfill({ json: run ?? { items: [] } });
  });
}

export async function mockWorkspace(
  page: import("@playwright/test").Page,
  populated = false,
  options: {
    taskDelayMs?: number;
    taskGate?: Promise<void>;
    apiGate?: Promise<void>;
    language?: "zh-CN" | "en" | null;
  } = {}
) {
  if (options.language !== null) {
    await page.addInitScript(
      (language) => {
        if (!window.localStorage.getItem("solutionbench.language")) {
          window.localStorage.setItem("solutionbench.language", language);
        }
      },
      options.language ?? "zh-CN"
    );
  }
  const solutionTemplates = [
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
      manifest: { api_version: "solutionbench/v1", kind: "Solution", provider: "openai-compatible" },
      source: "builtin",
      content_hash: "sha256:solution",
      created_at: "2026-09-26T00:00:00Z"
    }
  ];
  const evaluationTemplates = [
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
          description: "准确率",
          direction: "higher",
          scope: "aggregate"
        }
      ],
      source: "builtin",
      content_hash: "sha256:evaluation",
      created_at: "2026-09-26T00:00:00Z"
    }
  ];
  const datasets = populated
    ? [{ id: "data-1", name: "分类回归集", description: "文本分类样本", created_at: "2026-09-26T00:00:00Z" }]
    : [];
  await page.route("**/api/v1/**", async (route) => {
    if (options.apiGate) await options.apiGate;
    const path = new URL(route.request().url()).pathname;
    const json = (body: unknown, status = 200) =>
      route.fulfill({
        status,
        contentType: "application/json",
        body: JSON.stringify(body)
      });
    if (path.endsWith("/tasks")) {
      if (options.taskGate) await options.taskGate;
      if (options.taskDelayMs) {
        await new Promise((resolve) => setTimeout(resolve, options.taskDelayMs));
      }
      if (route.request().method() === "POST") {
        const definition = route.request().postDataJSON();
        const id =
          typeof definition.id === "string" && definition.id.trim()
            ? definition.id
            : `task-${snowflakeLikeID()}`;
        const created = {
          ...definition,
          id,
          kind: definition.task_kind,
          labels: definition.labels ?? [],
          created_at: "2026-09-26T00:00:00Z",
          schema_version: 2
        };
        tasks.push(created);
        return json(created, 201);
      }
      return json({ items: tasks });
    }
    const taskMatch = path.match(/\/tasks\/([^/]+)$/);
    if (taskMatch) {
      const id = decodeURIComponent(taskMatch[1]);
      const found = tasks.find((item) => item.id === id);
      return found ? json(found) : json({ error: { message: "task not found" } }, 404);
    }
    if (path.endsWith("/solution-templates")) {
      if (route.request().method() === "POST") {
        const definition = route.request().postDataJSON();
        const id =
          typeof definition.id === "string" && definition.id.trim()
            ? definition.id
            : `template-${snowflakeLikeID()}`;
        const created = {
          ...definition,
          id,
          source: "user",
          content_hash: "sha256:created",
          created_at: "2026-09-26T00:00:00Z"
        };
        if (solutionTemplates.some((item) => item.id === created.id && item.version === created.version)) {
          return json({ error: { message: "duplicate template revision" } }, 409);
        }
        solutionTemplates.push(created);
        return json(created, 201);
      }
      return json({ items: solutionTemplates });
    }
    if (path.endsWith("/evaluation-templates")) {
      if (route.request().method() === "POST") {
        const definition = route.request().postDataJSON();
        const id =
          typeof definition.id === "string" && definition.id.trim()
            ? definition.id
            : `eval-template-${snowflakeLikeID()}`;
        if (
          evaluationTemplates.some(
            (item) => item.id === id && item.version === definition.version
          )
        ) {
          return json({ error: { message: "duplicate template revision" } }, 409);
        }
        const created = {
          ...definition,
          id,
          source: "user",
          content_hash: "sha256:created-evaluation",
          created_at: "2026-09-26T00:00:00Z"
        };
        evaluationTemplates.push(created);
        return json(created, 201);
      }
      return json({ items: evaluationTemplates });
    }
    if (populated) {
      const createdAt = "2026-09-26T00:00:00Z";
      if (path.endsWith("/datasets")) {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON() as { name: string; description?: string };
          const dataset = {
            id: "data-created",
            name: body.name,
            description: body.description ?? "",
            created_at: createdAt
          };
          datasets.push(dataset);
          return json(dataset, 201);
        }
        return json({ items: datasets });
      }
      const dataset = datasets.find((item) => path.endsWith(`/datasets/${item.id}`));
      if (dataset) return json(dataset);
      if (path.endsWith("/datasets/data-1/versions")) {
        return json({ items: [{ id: "version-1", dataset_id: "data-1", version: 1, case_count: 12, status: "confirmed", content_hash: "sha256:data", created_at: createdAt }] });
      }
      if (path.endsWith("/dataset-versions/version-1")) return json({ id: "version-1", dataset_id: "data-1", version: 1, case_count: 12, status: "confirmed", content_hash: "sha256:data", created_at: createdAt });
      if (path.endsWith("/dataset-versions/version-1/cases")) return json({ items: Array.from({ length: 12 }, (_, index) => ({
        id: `case-${index + 1}`, external_id: `sample-${index + 1}`,
        input: { text: index % 2 === 0 ? "配送及时，包装完好。" : "等待时间过长。" },
        reference_output: { label: index % 2 === 0 ? "positive" : "negative" }, slices: { category: "regression" }
      })) });
      if (path.endsWith("/solutions")) {
        return json({ items: [{
          id: "sol-1",
          name: "分类服务",
          version: "1",
          task_id: task.id,
          task_version: "1",
          provider: "openai-compatible",
          solution_template_id: "openai-compatible-chat",
          solution_template_version: "1",
          parameter_hash: "sha256:params",
          configuration_hash: "sha256:config",
          resolved_parameters: {
            base_url: "https://api.example.com/v1",
            model: "benchmark-model",
            temperature: 0
          },
          manifest: {
            api_version: "solutionbench/v1",
            kind: "Solution",
            name: "分类服务",
            version: "1",
            provider: "openai-compatible",
            task: { id: task.id, kind: "text-classification", version: "1" },
            mapping: {
              version: "solutionbench/mapping/v1",
              input: { input: "$.case.input" },
              output: { output: "$.choices[0].message.content" }
            },
            config: {
              base_url: "https://api.example.com/v1",
              model: "benchmark-model",
              temperature: 0
            }
          },
          created_at: createdAt
        }] });
      }
      if (path.endsWith("/plans")) {
        return json({ items: [{ id: "plan-1", name: "分类服务对比", version: "1", task_id: task.id, task_version: "1", dataset_version_id: "version-1", candidate_solution_ids: ["sol-1"], solution_revisions: [{ solution_id: "sol-1", version: "1" }], evaluation_bindings: [{ name: "准确率", template_id: "classification-evaluation", template_version: "1", metrics: [{ name: "accuracy" }] }], repetitions: 1, random_seed: 42, execution_policy: { concurrency: 2 }, decision_policy: {}, configuration_hash: "sha256:plan", created_at: createdAt }] });
      }
      if (path.endsWith("/plans/plan-1")) return json({ id: "plan-1", name: "分类服务对比", version: "1", task_id: task.id, task_version: "1", dataset_version_id: "version-1", candidate_solution_ids: ["sol-1"], solution_revisions: [{ solution_id: "sol-1", version: "1" }], evaluation_bindings: [{ name: "准确率", template_id: "classification-evaluation", template_version: "1", metrics: [{ name: "accuracy" }] }], repetitions: 1, random_seed: 42, execution_policy: { concurrency: 2 }, decision_policy: {}, configuration_hash: "sha256:plan", created_at: createdAt });
      if (path.endsWith("/plans/plan-1/executions")) return json({ items: [] });
      if (/\/plans\/[^/]+\/availability$/.test(path)) return json({ executable: true, blockers: [] });
      const run = { id: "run-1", task_id: task.id, dataset_version_id: "version-1", solution_id: "sol-1", status: "succeeded", total_cases: 12, completed_cases: 12, failed_cases: 0, baseline: false, created_at: createdAt, summary: { metrics: [{ name: "accuracy", version: "1", direction: "higher", value: 0.92, sample_count: 12 }], usage: {}, cost: { total_usd: 0.02 } } };
      if (path.endsWith("/runs")) return json({ items: [run] });
      if (path.endsWith("/runs/run-1")) return json(run);
    }
    return json({ items: [] });
  });
}

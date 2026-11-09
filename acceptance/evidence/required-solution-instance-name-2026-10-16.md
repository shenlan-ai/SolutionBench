# 方案实例名称验收记录

日期：2026-10-16。变更：`required-solution-instance-name-v1`。用户明确要求所有方案模板强制提供方案实例名称首字段，并修改创建、编辑的前后端逻辑。

## 行为与边界

- 公共实例化参数 `name` 固定为 string、必填、基础分组、首位、无默认值。新建、导入及编辑另存模板时自动规范化；参数结构或重复项错误仍拒绝。
- 创建和编辑方案的首个输入为方案实例名称；编辑回填旧名称。表单和 JSON 实际提交对象均检查缺失、null、空串、空白和非字符串，API 同样拒绝，不创建无效实例。
- 方案名称、Manifest 名称、参数快照一致，名称参与参数与配置 Hash。旧模板原始定义、版本、Hash 以及已有方案、计划、运行均不改写。
- 沿用共享 Drawer、HeroUI Select、Animate UI Button 和 shadcn Input，不引入新依赖。评测模板不受影响。

## 验证

### 自动化检查

- 模型、Process、API 专项测试通过，覆盖模板名称规范化、缺失/null/空串/空白/错误类型拒绝、创建及编辑另存、名称一致性和旧 Hash 保护。
- CLI 和 HTTP Runner 示例已补齐显式名称；`go test ./packages/cli/internal/cli ./runners/http ./packages/core/model ./packages/core/process` 通过。
- Web Vitest：6 个文件、26 项通过；新增共享规则校验及模板交换回归。
- 名称专项 Playwright：16 项通过，覆盖 zh-CN/en 与 1440/960/375/320px；另有晚到模板选择回归通过。检查创建和模板编辑提交内容、首字段、编辑回填、空白拒绝、JSON 缺失及错误类型、切换模板保留名称、窄屏无溢出。
- 完整 `go run ./packages/dev/cmd/solutionbench-dev verify` 通过（exit 0）：doctor、OpenSpec/翻译/设计系统校验、Go vet/golangci-lint、Ruff、Go/Python/TypeScript 类型检查、Go race、pytest 16 项、Vitest 26 项、Playwright 183 项、Web 契约一致性、Go/Web 构建和 govulncheck。漏洞扫描未发现代码调用的漏洞。
- verify 中的外部集成套件因未设置 `SOLUTIONBENCH_TEST_DATABASE_URL`、`SOLUTIONBENCH_TEST_MINIO_ENDPOINT` 和 `SOLUTIONBENCH_TEST_API_URL` 按既有规则跳过；真实 Compose 部署、API 与数据库快照检查另行执行并通过，不能视为该外部套件已运行。
- 最终 `go run ./packages/dev/cmd/solutionbench-dev validate` 通过（exit 0）：621 个翻译键映射、设计系统检查、49 项 OpenSpec 严格校验均通过。

### 真实部署与浏览器

- `docker compose -f infra/compose.yaml -f .codex-artifacts/three-case-benchmark/compose.llm.yaml build api worker web` 成功；以相同 Compose 文件 `up -d api worker web` 部署完成。API、Worker、Web 及依赖容器均 healthy。
- 在真实 `http://127.0.0.1:5173` 上使用 Chromium/Playwright，覆盖 1440/375/320px：OpenAI @2 详情首参数必填、模板编辑固定名称定义、方案创建名称为空且首位、编辑回填、空白拒绝、取消返回。通过鼠标与 Tab/Shift+Tab 操作检查名称焦点，并检查稳定截图；已检查范围内未发现遮挡、文字裁切或异常内层焦点框。
- 真实实例化 API 的 6 类无效名称全部返回 400，错误指明 name；页面无 JavaScript 异常，方案列表前后完全一致。未保存任何测试资源或创建运行。
- 本次浏览器环境为 Chromium；未验证其他浏览器内核、真实中文输入法和手机软键盘。

本地证据目录：`.codex-artifacts/required-solution-instance-name/`。

| 证据 | 内容 |
| --- | --- |
| `e2e-focused.log` | 17 项专项及晚到模板回归结果 |
| `verify-final-tail.log` | 完整门禁的后半段输出、183 项 E2E 汇总、契约、构建及漏洞扫描结果 |
| `validate-final.log` | 最终翻译、设计系统和 OpenSpec 严格校验输出 |
| `zh-CN-*-solution-edit.png`、`en-*-solution-edit.png` | 中英文、桌面及窄屏编辑表单 |
| `zh-CN-*-template.png`、`en-*-template.png` | 模板创建/编辑固定名称定义 |
| `live-1440-template-detail.png` | 部署后 OpenAI @2 首参数名称及必填状态 |
| `live-*-create-keyboard-focus.png` | 真实创建表单首字段和键盘焦点 |
| `live-*-edit-keyboard-focus.png`、`live-*-edit-invalid-focus.png` | 真实编辑回填及错误后焦点 |
| `live-video/*.webm` | 真实页面操作过程记录 |
| `live-browser.cjs`、`live-browser-result.json` | 可重复执行的无资源写入检查及结构化结果 |

### 既有 benchmark 保护

部署前保存数据库备份 `before.dump` 及业务快照 `live-before.json`，部署后执行 `live-verification.py after` 通过：31 张业务表的全部原有行 Hash 保持一致；三题运行 `run_d2be85a0624a01e3517583b1e0026c9a` 完全一致，报告除每次读取生成的 `generated_at` 外内容一致，没有新运行。

备份 SHA-256：`4f29edc837b1e4350d61c8383fa31cf39663ea97848dec65d284eaf30406db69`。结构化结果位于 `live-after.json`。

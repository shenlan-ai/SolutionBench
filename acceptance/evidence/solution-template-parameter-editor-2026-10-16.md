# 方案模板参数完整编辑验收

变更：`solution-template-parameter-editor-v1`。用户要求逐参数完整编辑和默认版本加 1，并明确 name 不可编辑。

## 范围

- 创建和编辑共用参数编辑器，支持六种类型、必填、说明、默认值、基础/高级分组、枚举、数值上下限、列表最小长度、增加、删除、排序和参数 JSON。name 作为固定首参数展示，不可编辑。
- 默认版本 2 → 3，点分数字递增最后一段，并跳过已占用值；新模板使用既有不可变创建接口。改名同步更新 Manifest 中匹配占位符，未定义引用阻止保存。
- 0、false、空串、空列表、空对象可与无默认值区分；无效草稿保留，前后端拒绝类型或约束错误。旧模板读取和 Resolve 不加入新发布校验，历史资源保持原样。

## 验证记录

- 模型、Process、API 测试通过；API 测试验证同 ID 的 2/3 版本分别实例化到正确执行配置，拒绝重复版本和五类无效定义，原定义保持一致。
- Vitest 7 个文件、31 项通过；覆盖完整字段与扩展字段保留、默认值、错误恢复、重排、占位符更新和版本递增。
- 类型检查、Web lint、658 个翻译键和设计系统检查通过。
- 逐参数编辑专项 8 项通过（中英文 × 1440/960/375/320px），旧必填名称及统一抽屉回归也已通过。覆盖改名、完整字段、排序删除、JSON 错误恢复、扩展字段、提交版本与旧版详情。
- 截图复查发现 HeroUI 勾号 z-index 穿透固定操作栏、颜色被旧主题继承规则覆盖；用组件局部 stacking context 和 token 配色修复，新增真实滚动遮挡与配色断言，8 项复查通过。日志 `e2e-visual-recheck.log`，1440/960/375/320px 截图在 `.codex-artifacts/solution-template-parameter-editor/`。
- 2026-10-17 真实部署：`api`、`worker`、`web` 镜像重新构建并通过 Compose 更新；8 个服务全部 running/healthy。日志 `build-final.log`、`deploy.log`。
- 真实页面：中英文 × 1440/320px 共 4 组检查通过。打开 `openai-compatible-chat@2` 的编辑抽屉，默认版本为 3，name 固定；修改 base_url 为 endpoint 后 Manifest 引用同步更新，默认值及约束可编辑，取消后无新模板。真实 API 拒绝非法 integer 默认值（HTTP 400），模板列表前后一致。记录 `live-ui-results.json`、`live-ui.log` 和 `live-*-fields.png`；桌面与手机截图人工复查通过。
- 数据保护：部署及真实页面复验后，31 张业务表全部原行保持一致，无新增运行，原三题 benchmark `run_d2be85a0624a01e3517583b1e0026c9a` 与报告内容保持一致（仅忽略响应生成时间）。结果 `live-after.json`；备份 `before.dump` SHA-256 为 `4f29edc837b1e4350d61c8383fa31cf39663ea97848dec65d284eaf30406db69`。
- 首轮完整 verify 的创建模板旧用例因“名称”模糊匹配新增“参数名称”字段而失败，已增加 exact 匹配并单独复测通过（`create-recheck.log`）。期间并行专项复测共用 test-results 目录，导致末项测试收尾的 trace 文件丢失；已停止并行使用该目录并串行重跑。首轮 `verify.log` 保留原始记录。
- 串行重跑：`verify-final.log` 记录全部 191 项 Playwright 回归通过（17.9 分钟），包括创建模板和 200% 文字缩放；doctor、validate、lint、typecheck、Go race、pytest 16 项及 Vitest 31 项也全部通过。该命令在全流程累计 20 分钟时触发开发 CLI 既有总时限，先终止 pnpm 父进程，Playwright 子进程随后完成全部测试，因此 CLI 退出码为 1，未执行 contracts/build/govulncheck。不能将此日志描述为完整 verify 成功。
- 不修改 CI 门禁规则或默认时限。使用既有 `SOLUTIONBENCH_SKIP_E2E=true` 补跑 verify 的其余步骤，退出码为 0（`verify-complement.log`）；浏览器测试结果以上一条实际执行的完整 191 项为准。contracts 一致性、Go/Web build 均通过，govulncheck 为 0 个调用漏洞（另报告 1 个未调用的依赖模块漏洞）。整体验收分段执行，不将跳过浏览器回归的补验单独描述为完整回归通过。
- 本机未设置 `SOLUTIONBENCH_TEST_DATABASE_URL`、`SOLUTIONBENCH_TEST_MINIO_ENDPOINT`、`SOLUTIONBENCH_TEST_API_URL`，开发 CLI 的外部集成检查按既有逻辑显示 SKIP；本次另有真实 Compose 服务、Web/API 和数据库快照验证，不将其描述为完整 Compose 集成套件通过。
- 最终 `solutionbench-dev validate` 退出码为 0：658 个翻译键、设计系统和全部 50 项 OpenSpec 规格/变更检查通过，日志 `validate-final.log`。

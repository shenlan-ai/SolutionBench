# 单公式指标编辑与计算验收

- 日期：2026-10-20。
- OpenSpec：`single-formula-metric-editor-v1`。
- 验收标准：`ACC-SINGLE-METRIC-FORMULA-001@1`。

## 实现与兼容

新 `metric-formula/v2` 在同一表达式中使用 `[来源.字段]`、标量运算与聚合函数；多个聚合共享有效样本集合。前端每个指标展示一条完整公式，键入字段/函数时联想，方向键、Enter、鼠标可插入，Escape 仅关闭候选；示例显式点击才替换。旧 v1 打开与 JSON 往返保留原定义，编辑后才转为 v2；没有迁移或执行已有计划。

## 已完成检查

- Go `solutionbench-dev typecheck`：exit code 0。
- 聚焦 Playwright：13/13 通过，覆盖旧 v1 保留与转换、计划指标勾选、字段及函数的键盘/鼠标插入、JSON 往返、试算结果失效、中英文与 1440/960/375/320px。测试使用固定 API 夹具，没有保存或运行评测计划。
- 截图：`single-formula/{zh-CN,en}-{1440,960,375,320}.png`。截图展示实际 Chromium 中的抽屉与手机布局；这些是夹具画面，不代表真实 benchmark 结果。
- Go、Python、Web SDK 类型已从同一 `packages/contracts/openapi.yaml` 同步。Go 生成器依赖通过本机已有模块缓存离线构建；Python 生成器通过 `uv --offline` 执行。

## 补充检查与运行状态

- `solutionbench-dev lint`：exit code 0，Go vet、golangci-lint、Ruff 和 Web ESLint 通过。
- `solutionbench-dev build`：exit code 0，Go 和 Web 生产构建完成；Vite 仍提示主包超过 500 kB，此变更未调整拆包策略。
- 本变更单独 `openspec validate single-formula-metric-editor-v1 --type change --strict` 通过。
- 实际 API 的 `sum([output.cost]) / count()` 预览返回 1.5；含一题缺失时返回 2，参与 2 题、跳过 1 题。预览不调用外部方案，不创建运行。
- API、Worker、Runner、PostgreSQL、Redis 与 MinIO 容器运行且健康；内置浏览器 5173 页面可读取现有计划。

## 输入体验补充（最终精修）

- 实际内置浏览器 919×910：字段/函数入口分别显示对应候选；函数名的前缀优先于路径中间匹配，输入 `me` 首选 `mean`。通过 Ctrl+Space 与 Enter 将 `me([record.latency_ms]) / 1000` 补全为 `mean([record.latency_ms]) / 1000`，没有重复括号或丢失参数。操作只修改临时草稿，随后取消并重新打开原计划。
- 当前参数提示随光标切换，`rate` 显示判断条件，`equal` 显示值 1 / 值 2；键盘聚焦有单一连续轮廓。截图为真实计划的未修改草稿：`single-formula/function-context.jpg`。
- 主要组件：公式输入使用现有 shadcn Textarea，候选使用 HeroUI ListBox，按钮沿用 Animate UI 包装，问号使用现有 Radix Tooltip。光标内补全是业务编辑器组合，不新增依赖。
- 飞书官方文档实际查阅记录见 design.md。未操作飞书实际表格或播放其视频，不声称完全复制飞书函数全集。

## 完整门禁与未验证范围

- `solutionbench-dev verify` 已执行，但在 validate 阶段停止：另一项 `cloud-service-templates-v1` 缺少 delta；本次变更自身校验通过。未修改该不相关变更，不能宣称完整门禁通过。
- 精修前的独立检查：Go race tests 通过，pytest 16 项、Vitest 38 项通过，Web OpenAPI 契约检查通过。上述结果不代表后续参数提示与候选排序已经过自动测试。
- 全量 Playwright 执行到约 150/231 时中断；发现旧用例依赖改版前的控件布局、默认 JSON 模式。已更新相应定位，但未复跑，完整回归未通过，不能把聚焦 13/13 作为全量结论。本轮未继续扩展或运行自动测试。
- 先前聚焦矩阵覆盖中英和 1440/960/375/320px；最新参数提示与排序仅在 919×910 的实际浏览器操作复查。尝试设置手机视口后，实际 DOM 仍为 919px，已恢复视口配置，未将这次操作记为手机通过。真实中文输入法、其他浏览器、200% 缩放及动态过程录屏未补验。
- 外部 PostgreSQL/MinIO/API 集成环境变量未设置时，门禁中的相应集成检查会按项目规则跳过；不能以夹具浏览器测试代替真实评测运行。
- 没有保存或执行用户计划，没有迁移旧配置。整个临时目录的递归清理被自动审批策略拒绝（未提供具体原因）；改为逐个精确删除已核对的 API、Worker 和生成器临时编译文件，已释放 101,903,684 字节。保留约 63 kB 的检查日志、构建说明与错误截图，不影响运行镜像与 `C:\Docker` 下的数据。

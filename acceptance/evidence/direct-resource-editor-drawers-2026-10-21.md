# 六类资源直接编辑侧栏验收（2026-10-21）

关联变更：`direct-resource-editor-drawers-v1`；验收标准：`ACC-DIRECT-RESOURCE-EDITOR-001@1`。

## 实现范围

Task、Dataset、SolutionTemplate、EvaluationTemplate、Solution、BenchmarkPlan 从目录、总览链接或直接 URL 打开时均进入预填编辑侧栏。取消、关闭与 Escape 返回目录；保存遵循原有数据集更新和不可变修订规则。只读 Run 与报告保留原流程。

同一侧栏通过配置/业务页签访问关联资源、数据版本、固化快照、执行与结果；切换保持配置草稿和阶段，隐藏面板不进入焦点顺序。保存中关闭、业务页签和删除被锁定。计划执行针对已保存配置，旁边问号说明其边界。Task 契约帮助迁入编辑字段，避免移除旧详情面板后丢失说明。

## 验证记录

- 最终源码的 ESLint、44 条 Vitest 与包含 TypeScript 检查的生产构建已通过。构建保留既有大 chunk 提示；Vitest 有 HeroUI PressResponder 警告。日志见 `direct-editor-lint.log`、`direct-editor-unit.log`、`direct-editor-build.log`。
- 中英文 × 1440/1024/390/320px 的六类直接编辑、草稿保持、键盘聚焦、零写入取消和只读结果用例已通过初次针对性检查。
- 全量 Playwright 首轮 177 通过后因 18 个旧详情断言停止；第二轮 253 通过后因 20 个失败停止。已迁移详情断言至编辑阶段或业务页签，并恢复 Task 契约帮助。
- 最后一次全量执行 305 项，299 通过、6 失败（`direct-editor-playwright-final.log`）。4 项失败由并行运行共用 Playwright 证据目录引起；另有旧只读侧栏640px断言和112次导航的120秒总时限，分别更新为现有编辑侧栏720px基线及180秒时限。隔离输出后专项复查18项，17通过，剩余模板原始名称应为英文而非展示层翻译；修正后单项复查通过。日志见 `direct-editor-recheck.log`（17通过）及 `direct-editor-composition.log`（1通过）。305项均有通过记录，但不将分轮结果表述成一次全绿的全量执行。
- 专项新增测试发现 Dataset 元数据刷新会使表单在保存回调前重建，遗留父级保存锁。表单现在仅在资源切换或成功保存回调后重建。最终专项检查已覆盖保存期间锁定、失败保留草稿、成功解锁以及同侧栏12条数据用例访问；10项直接编辑检查全部通过。
- 内置浏览器实际 API 页面已确认直接显示“编辑评测模板”、预填名称及新版本，无二次编辑按钮；没有提交真实资源变更。内置浏览器截图调用超时，临时视口已调用 reset 恢复。
- 截图由项目 Playwright 在 mock API 数据下生成并更新，覆盖六类资源 × 中英文 × 四种宽度，共48张；代表资源编辑状态，不能证明真实 API 写入或外部 Runner 成功。截图路径：`acceptance/evidence/direct-resource-editor-drawers-v1/`。已实看桌面数据集、紧凑模板及中英文手机配置，页签16px、焦点清晰、底部操作可见，无截图可见的溢出。
- i18n静态检查（762项）、设计系统静态检查、当前 OpenSpec strict 和7份使用/设计文档的64个本地链接检查通过。
- 已运行 `go run ./packages/dev/cmd/solutionbench-dev verify`，停在 validate：全部规范检查85通过、1失败，既有 `cloud-service-templates-v1` 缺少 delta。当前变更通过；未修改无关云服务变更，也不宣称仓库总验证通过。日志见 `direct-editor-verify.log`。

## 代表证据

- `direct-resource-editor-drawers-v1/zh-CN-1440-datasets.png`
- `direct-resource-editor-drawers-v1/zh-CN-1024-evaluation-templates.png`
- `direct-resource-editor-drawers-v1/en-320-plans.png`
- `direct-editor-build.log`
- `direct-editor-playwright-final.log`
- `direct-editor-recheck.log`
- `direct-editor-composition.log`
- `direct-editor-verify.log`

## 证据限制

本轮复用现有进场和交互动效，自动化检查包含动画落定、键盘焦点、常规和reduced motion。内置浏览器截图和最终刷新间歇超时，未完成逐帧人工动态观看；截图与断言不作为新增动效质量的证明。真实后端写入、外部执行和容器集成不属于本次mock回归证明范围。

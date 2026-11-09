# 任务结构名称验收

变更：`task-contract-readable-labels-v1`；标准：`ACC-TASK-CONTRACT-LABELS-001@1`。

## 实现

任务详情、创建及编辑采用“参考输出结构 / Reference output schema”和“资源附件结构 / Attachment schema”。详情与字段表单解释标准答案、媒体引用及其与实际数据的区别。编辑另存和完整 JSON 保留 `reference_schema`、`asset_schema`；本次未增加 Runner 资产解析行为。

## 验证

- OpenSpec 单变更严格校验通过。
- 仓库 `typecheck` 通过，覆盖 Go 编译、Python pyright 与 TypeScript。
- 聚焦 Playwright：中英文 × 1440/375/320px。首次 5/6 通过；中文桌面在源码热更新期间编辑后等待 textarea 超时，源码稳定后同一路径重跑 1/1 通过。未放宽断言或超时。
- 检查真实 React 页面截图：任务详情和创建表单的新名称、说明可读，手机单列自然换行，未发现本次文案造成的横向溢出；保留原组件和样式。使用已有 E2E API fixture，不代表真实业务数据。
- 完整仓库 `verify` 未通过：doctor、validate（51/51）、lint、typecheck、Go 测试、Python（16/16）和 Vitest（31/31）完成；Playwright 中本次新增场景 6/6 通过，既有 `required template instance name zh-CN 375` 在等待参数行 `data-parameter-name="name"` 时超时。命令在测试阶段以 `pnpm.cmd failed: exit status 1` 退出，后续检查未执行，已停止遗留浏览器测试进程。未调整超时、门禁或范围外业务代码。
- 验收关联补齐后再次执行仓库 `validate`，51/51 通过。
- 上述既有模板场景在源码未改动情况下单独复查，1/1 通过；这不替代完整 `verify`，全量门禁仍记为未通过。命令日志保存在 `.codex-artifacts/task-contract-readable-labels-v1/`。

## 截图

- [中文手机详情](task-contract-readable-labels-v1/zh-CN-375-detail.png)
- [中文窄屏创建](task-contract-readable-labels-v1/zh-CN-320-create.png)
- [中文桌面详情](task-contract-readable-labels-v1/zh-CN-1440-detail.png)
- [英文桌面详情](task-contract-readable-labels-v1/en-1440-detail.png)
- [英文窄屏创建](task-contract-readable-labels-v1/en-320-create.png)

本次未修改组件交互、动画或布局；截图支持文案阅读和响应式检查，不作为完整动效验收的证明。
